// Compiled on Windows against the existing WinForms executable. No UI or game is started.
using System;
using System.Net;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using LoDMeter;
class DesktopAuthenticationTests {
 sealed class Handler : HttpMessageHandler {
  public int Calls;
  public HttpStatusCode Status=HttpStatusCode.OK;
  public string Body="{\"service\":\"lod-meter\",\"authenticated\":true}";
  protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,CancellationToken cancel) {
   Calls++;
   Require(request.Method==HttpMethod.Get&&request.RequestUri.AbsolutePath=="/api/auth","Read-only authentication route");
   Require(request.Headers.Authorization!=null&&request.Headers.Authorization.Scheme=="Bearer"&&request.Headers.Authorization.Parameter=="test-only","Exact token handoff");
   return Task.FromResult(new HttpResponseMessage(Status){Content=new StringContent(Body)});
  }
 }
 static void Require(bool value,string message) {if(!value)throw new Exception(message);}
 static void Rejected(Action action) {
  try {action();}catch(InvalidOperationException e){Require(e.Message==CaptureAuthentication.RecoveryMessage,"Safe recovery message");return;}
  throw new Exception("Expected authentication rejection");
 }
 static async Task Run() {
  const string url="http://127.0.0.1:8765";
  const string config="{\"url\":\"http://127.0.0.1:8765\",\"token\":\"test-only\"}";
  Require(CaptureAuthentication.ResolveToken(null,null,config,url)=="test-only","Existing config token");
  Require(CaptureAuthentication.ResolveToken(null,"test-only","invalid config",url)=="test-only","Environment precedence");
  Require(CaptureAuthentication.ResolveToken("test-only","other",null,url)=="test-only","Owned token precedence");
  Rejected(()=>CaptureAuthentication.ResolveToken(null,null,null,url));
  Rejected(()=>CaptureAuthentication.ResolveToken(null,"",config,url));
  Rejected(()=>CaptureAuthentication.ResolveToken(null,null,"{}",url));
  Rejected(()=>CaptureAuthentication.ResolveToken(null,null,config.Replace("127.0.0.1","example.com"),url));
  using(var handler=new Handler())using(var client=new HttpClient(handler)) {
   Rejected(()=>CaptureAuthentication.VerifyAsync(client,url,null).GetAwaiter().GetResult());
   Require(handler.Calls==0,"Missing token must not send a request");
   await CaptureAuthentication.VerifyAsync(client,url,"test-only");
   handler.Status=HttpStatusCode.Unauthorized;
   Rejected(()=>CaptureAuthentication.VerifyAsync(client,url,"test-only").GetAwaiter().GetResult());
   handler.Status=HttpStatusCode.Redirect;
   Rejected(()=>CaptureAuthentication.VerifyAsync(client,url,"test-only").GetAwaiter().GetResult());
   handler.Status=HttpStatusCode.OK;handler.Body="{\"service\":\"other\",\"authenticated\":true}";
   Rejected(()=>CaptureAuthentication.VerifyAsync(client,url,"test-only").GetAwaiter().GetResult());
  }
  Require(CaptureAuthentication.IsConnectionRefused(new HttpRequestException("probe",new System.Net.Sockets.SocketException(10061))),"Connection refused permits own startup");
  Require(!CaptureAuthentication.IsConnectionRefused(new HttpRequestException("timeout")),"Other failures must not trigger replacement");
  Console.WriteLine("Desktop authentication regressions passed (no game attachment).");
 }
 static int Main() {try{Run().GetAwaiter().GetResult();return 0;}catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}}
}
