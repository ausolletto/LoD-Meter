// Real extracted EXE/service lifecycle checks. Never starts a collector or attaches Frida.
using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using LoDMeter;
class PackagingSmoke {
 static string root,data;
 static readonly HttpClient http=new HttpClient(new HttpClientHandler {UseProxy=false,AllowAutoRedirect=false}) {Timeout=TimeSpan.FromSeconds(1)};
 static void Require(bool condition,string message){if(!condition)throw new Exception(message);}
 static Process Start(string file,string args,string token) {
  var psi=new ProcessStartInfo {FileName=file,Arguments=args,WorkingDirectory=Path.GetTempPath(),UseShellExecute=false};
  psi.EnvironmentVariables["LOD_METER_DATA_DIR"]=data;
  psi.EnvironmentVariables.Remove("LOD_METER_TOKEN");
  if(token!=null)psi.EnvironmentVariables["LOD_METER_TOKEN"]=token;
  // System Node/PATH must not be needed by the packaged launcher.
  psi.EnvironmentVariables["PATH"]=Environment.GetFolderPath(Environment.SpecialFolder.System);
  return Process.Start(psi);
 }
 static async Task<bool> Online(){try{using(var r=await http.GetAsync("http://127.0.0.1:8765/api/state"))return r.IsSuccessStatusCode;}catch{return false;}}
 static async Task WaitOnline(bool expected) {for(int i=0;i<100;i++){if(await Online()==expected)return;await Task.Delay(100);}throw new Exception("Unexpected service readiness/shutdown");}
 static async Task Close(Process p) {
  for(int i=0;i<100;i++){p.Refresh();if(p.MainWindowHandle!=IntPtr.Zero)break;if(p.HasExited)throw new Exception("WinForms exited before opening");await Task.Delay(100);}
  Require(p.CloseMainWindow(),"Expected a real WinForms main window");
  for(int i=0;i<100&&!p.HasExited;i++)await Task.Delay(100);
  Require(p.HasExited&&p.ExitCode==0,"WinForms did not close cleanly");
 }
 static int BundledNodes() {
  int count=0;foreach(var p in Process.GetProcessesByName("node")){try{if(String.Equals(p.MainModule.FileName,Path.Combine(root,"runtime","node.exe"),StringComparison.OrdinalIgnoreCase))count++;}catch{}finally{p.Dispose();}}return count;
 }
 static void NoRuntimeFilesInBundle() {
  foreach(var name in new[]{"events.ndjson","desktop-capture.log","capture-config.json","capture-stop.request","live-status.json"})Require(!File.Exists(Path.Combine(root,name)),"Runtime writes escaped application data");
  Require(Directory.GetFiles(root,"capture-*.ndjson").Length==0,"Raw captures must stay out of application directory");
 }
 static async Task Run(string bundle,string scratch) {
  root=Path.GetFullPath(bundle);data=Path.Combine(Path.GetFullPath(scratch),"data with spaces");Directory.CreateDirectory(data);
  Require(!await Online(),"Port 8765 is already occupied; never stop an unrelated listener");
  Process app=null,external=null;
  try {
   app=Start(Path.Combine(root,"LoD_Meter.exe"),"",null);await WaitOnline(true);await Task.Delay(1200);
   Require(!app.HasExited,"Packaged executable startup failed");
   using(var unauthorized=await http.GetAsync("http://127.0.0.1:8765/api/auth"))Require(unauthorized.StatusCode==HttpStatusCode.Unauthorized,"Owned service requires authentication");
   Require(BundledNodes()==1,"Desktop must use one bundled Node service");
   await Close(app);app.Dispose();app=null;await WaitOnline(false);
   Require(BundledNodes()==0,"Owned Node process must exit");
   Require(File.Exists(Path.Combine(data,"desktop-capture.log")),"Desktop diagnostics must use application data");
   Require(!File.Exists(Path.Combine(data,"capture-config.json")),"Owned token must not be persisted");
   Console.WriteLine("PASS extracted WinForms executable, bundled Node, readiness, auth rejection, owned service shutdown");
   var bytes=new byte[32];using(var rng=RandomNumberGenerator.Create())rng.GetBytes(bytes);var token=BitConverter.ToString(bytes).Replace("-","");
   external=Start(Path.Combine(root,"runtime","node.exe"),"\""+Path.Combine(root,"server.mjs")+"\"",token);await WaitOnline(true);
   await CaptureAuthentication.VerifyAsync(http,"http://127.0.0.1:8765",token);
   // Reuse a real authenticated external service, then fail closed with no token/wrong token.
   foreach(var candidate in new[]{token,null,"wrong-test-only"}) {
    app=Start(Path.Combine(root,"LoD_Meter.exe"),"",candidate);await Task.Delay(2000);
    Require(!app.HasExited,"Existing-service desktop startup failed");
    await Close(app);app.Dispose();app=null;
    Require(BundledNodes()==1,"No collector or replacement server should start");
    Require(!external.HasExited&&await Online(),"Closing desktop must preserve external service");
    await CaptureAuthentication.VerifyAsync(http,"http://127.0.0.1:8765",token);
   }
   Require(!File.Exists(Path.Combine(data,"events.ndjson")),"Readiness and authentication must not write telemetry");
   Require(!File.Exists(Path.Combine(data,"live-status.json")),"Smoke test must never start live capture");
   using(var request=new HttpRequestMessage(HttpMethod.Post,"http://127.0.0.1:8765/api/events")) {
    request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",token);
    request.Content=new StringContent("[{\"kind\":\"damage\",\"id\":\"packaging-synthetic-only\",\"t\":1,\"amount\":1,\"actual\":true}]",Encoding.UTF8,"application/json");
    using(var response=await http.SendAsync(request))Require(response.IsSuccessStatusCode,"Synthetic journal write failed with protected install directory");
   }
   Require(File.Exists(Path.Combine(data,"events.ndjson")),"Journal must be written to application data");
   Console.WriteLine("PASS explicitly synthetic ingestion writes journal in application data (not live capture)");
   NoRuntimeFilesInBundle();
   Console.WriteLine("PASS authenticated external service reuse, missing/mismatched token isolation and external ownership preservation");
  } finally {
   if(app!=null){if(!app.HasExited)app.Kill();app.Dispose();}
   if(external!=null){if(!external.HasExited){external.Kill();external.WaitForExit();}external.Dispose();}
   http.Dispose();
  }
 }
 static int Main(string[] args){try{Run(args[0],args[1]).GetAwaiter().GetResult();return 0;}catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}}
}
