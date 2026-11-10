using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace LoDMeter {
 public partial class MeterWindow {
  readonly string dataRoot;
  TextBox gamePath,runtimeEvidence;
  Button browseButton,replayButton,recordingsButton;
  bool replayMode=false,operationPending=false;
  string replayName="";

  internal static void RunPackageCheck(string reportFile) {
   var report=new Dictionary<string,object>();
   try{
    using(var window=new MeterWindow()){
     var bundled=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"runtime","node.exe");
     if(window.FindNode()!=bundled)throw new FileNotFoundException("Self-test requires the bundled Node runtime.");
     var info=window.NodeInfo("desktop-check.mjs","");info.EnvironmentVariables["PATH"]=Environment.SystemDirectory;
     using(var process=new Process {StartInfo=info}){
      process.Start();
      if(!process.WaitForExit(15000)){process.Kill();throw new TimeoutException("Bundled runtime check timed out.");}
      var output=process.StandardOutput.ReadToEnd();var error=process.StandardError.ReadToEnd();
      if(process.ExitCode!=0)throw new InvalidOperationException(error);
      report["runtime"]=window.json.Deserialize<Dictionary<string,object>>(output);
     }
     window.state=window.ReadReplayFile(Path.Combine(window.root,"samples","combat-first-200-events.ndjson")).GetAwaiter().GetResult();
     window.state["connected"]=false;window.replayMode=true;window.replayName="combat-first-200-events.ndjson";window.Render();
     if(Num(Get(window.state,"totalDamage"))!=211815796||window.damageGrid.Rows.Count!=11)throw new InvalidOperationException("Packaged replay or desktop damage binding did not match the real-event excerpt.");
     if(Get(window.state,"hpRestored")!=null||Get(window.state,"mpRestored")!=null)throw new InvalidOperationException("Unavailable recovery was incorrectly displayed as a measurement.");
     report["nativeReplayDamage"]=Get(window.state,"totalDamage");report["nativeReplayUnitRows"]=window.damageGrid.Rows.Count;
     if(window.damageReport.Nodes.Count!=11||window.damageReport.Nodes.Cast<TreeNode>().Any(n=>n.Nodes.Count==0))throw new InvalidOperationException("Damage source report is incomplete.");
     window.damageGrouping.SelectedIndex=1;
     if(window.damageReport.Nodes.Cast<TreeNode>().Any(n=>n.Nodes.Count==0))throw new InvalidOperationException("Damage element report is incomplete.");
     window.damageGrouping.SelectedIndex=0;window.effectGrouping.SelectedIndex=1;
     if(!window.effectReportSummary.Text.Contains("not been captured"))throw new InvalidOperationException("Missing CC evidence was not shown as unavailable.");
     window.compactToggle.Checked=true;window.compactToggle.Checked=false;
     report["damageBreakdownUnitRows"]=window.damageReport.Nodes.Count;report["sourceAndElementViews"]=true;report["missingControlOutcomesUnavailable"]=true;report["compactModeSwitch"]=true;
     window.CheckFarmingReport(report);
     if(Environment.GetEnvironmentVariable("LOD_RENDER_PREVIEW")=="1"){
      var previewRecording=Environment.GetEnvironmentVariable("LOD_RENDER_RECORDING");if(!String.IsNullOrEmpty(previewRecording)){window.state=window.ReadReplayFile(previewRecording).GetAwaiter().GetResult();window.replayName=Path.GetFileName(previewRecording);window.Render();}
      window.StartPosition=FormStartPosition.Manual;window.Location=new Point(-32000,-32000);window.ShowInTaskbar=false;window.Show();window.timer.Stop();Application.DoEvents();
      window.ExportReportPreview("Breakdown",Path.Combine(Path.GetDirectoryName(reportFile),"breakdown-preview.png"));
      window.effectGrouping.SelectedIndex=0;window.ExportReportPreview("Effects",Path.Combine(Path.GetDirectoryName(reportFile),"effects-preview.png"));
      window.ExportReportPreview("Reconciliation",Path.Combine(Path.GetDirectoryName(reportFile),"reconciliation-preview.png"));
      window.ExportReportPreview("Mechanics",Path.Combine(Path.GetDirectoryName(reportFile),"mechanics-preview.png"));
      window.ExportReportPreview("Boss & defense",Path.Combine(Path.GetDirectoryName(reportFile),"boss-preview.png"));
      window.farmingViews.SelectedIndex=1;window.ExportReportPreview("Farming",Path.Combine(Path.GetDirectoryName(reportFile),"rift-profit-preview.png"));
      window.compactToggle.Checked=true;window.ExportReportPreview("Breakdown",Path.Combine(Path.GetDirectoryName(reportFile),"compact-preview.png"));
     }
     report["nativeWindowConstructed"]=true;report["bundledNodeResolved"]=true;report["systemNodeRequired"]=false;report["gameAttached"]=false;report["passed"]=true;
     File.WriteAllText(reportFile,window.json.Serialize(report));
    }
   }catch(Exception ex){report["passed"]=false;report["error"]=ex.ToString();File.WriteAllText(reportFile,new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(report));Environment.ExitCode=1;}
  }

  static string LocateAppRoot() {
   var here=AppDomain.CurrentDomain.BaseDirectory;
   var packaged=Path.Combine(here,"app");
   if(File.Exists(Path.Combine(packaged,"capture.mjs")))return packaged;
   var source=Directory.GetParent(here.TrimEnd(Path.DirectorySeparatorChar)).FullName;
   if(File.Exists(Path.Combine(source,"capture.mjs")))return source;
   throw new FileNotFoundException("Application files are missing. Extract the whole LoD Meter ZIP before opening the EXE.");
  }
  static int ReservePort() {
   var socket=new TcpListener(IPAddress.Loopback,0);socket.Start();
   try{return ((IPEndPoint)socket.LocalEndpoint).Port;}finally{socket.Stop();}
  }
  Control BuildPortableControls() {
   var row=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=5,Padding=new Padding(0,6,0,6) };
   row.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
   foreach(var width in new []{120,165,155,10})row.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,width));
   gamePath=new TextBox { Dock=DockStyle.Fill,ReadOnly=true,BackColor=panel,ForeColor=text,BorderStyle=BorderStyle.FixedSingle,AccessibleName="Game installation folder" };
   browseButton=Button("Game folder");browseButton.Width=110;browseButton.Click+=(s,e)=>ChooseGameFolder();
   replayButton=Button("Replay recording…");replayButton.Width=155;replayButton.Click+=async(s,e)=>await ChooseReplay();
   recordingsButton=Button("Open recordings");recordingsButton.Width=145;recordingsButton.Click+=(s,e)=>Process.Start(new ProcessStartInfo {FileName=dataRoot,UseShellExecute=true});
   row.Controls.Add(gamePath,0,0);row.Controls.Add(browseButton,1,0);row.Controls.Add(replayButton,2,0);row.Controls.Add(recordingsButton,3,0);
   return row;
  }
  void LoadDesktopSettings() {
   var fallback="E:/SteamLibrary/steamapps/common/Legend of Defenders";
   try{var settings=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Path.Combine(dataRoot,"desktop-settings.json")));gamePath.Text=Str(Get(settings,"gameFolder"));}catch{gamePath.Text=Directory.Exists(fallback)?fallback:"Select the Legend of Defenders installation folder";}
  }
  void ChooseGameFolder() {
   using(var dialog=new FolderBrowserDialog {Description="Select the folder containing Legend of Defenders.exe and GameAssembly.dll",SelectedPath=Directory.Exists(gamePath.Text)?gamePath.Text:""}){
    if(dialog.ShowDialog(this)!=DialogResult.OK)return;
    if(!File.Exists(Path.Combine(dialog.SelectedPath,"GameAssembly.dll"))){MessageBox.Show(this,"GameAssembly.dll was not found in that folder.","Select the game folder");return;}
    gamePath.Text=dialog.SelectedPath;
    File.WriteAllText(Path.Combine(dataRoot,"desktop-settings.json"),json.Serialize(new Dictionary<string,object>{{"gameFolder",gamePath.Text}}));
   }
  }
  bool OwnedCapture(){return captureProcess!=null&&!captureProcess.HasExited;}
  void UpdateManagedControls() {
   var owned=OwnedCapture();startButton.Enabled=!owned&&!operationPending&&!closing;stopButton.Enabled=owned&&!operationPending&&!closing;
   browseButton.Enabled=!owned&&!operationPending;replayButton.Enabled=!owned&&!operationPending;
   processLabel.Text=owned?"Recording to Data. Closing this app stops its collector.":lastCaptureError.Length>0?lastCaptureError:replayMode?"Recorded events · replay does not attach to the game.":"Ready · choose the game folder, open the game, then start capture.";
  }
  async Task Poll() {
   if(polling||closing||replayMode||operationPending)return;polling=true;
   try{
    if(OwnedCapture()){
     var raw=await http.GetStringAsync(baseUrl+"/api/state");state=json.Deserialize<Dictionary<string,object>>(raw);Render();
    }else{
     if(state.Count>0){state["connected"]=false;Render();}
     else{connection.Text="Ready · no capture running";summary.Text="Open Legend of Defenders, then click Start capture.\r\nReplay recording opens an existing NDJSON capture.";}
     UpdateManagedControls();
    }
   }catch{connection.Text=OwnedCapture()?"Starting capture…":"Capture stopped";UpdateManagedControls();}
   finally{polling=false;}
  }
  string FindNode() {
   var bundled=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"runtime","node.exe");if(File.Exists(bundled))return bundled;
   // Developer launcher compatibility. Distributed packages always bundle Node.
   var direct=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"nodejs","node.exe");if(File.Exists(direct))return direct;
   foreach(var part in (Environment.GetEnvironmentVariable("PATH")??"").Split(Path.PathSeparator)){try{var p=Path.Combine(part.Trim(),"node.exe");if(File.Exists(p))return p;}catch{}}
   throw new FileNotFoundException("The bundled runtime is missing. Extract the entire portable ZIP, including its runtime folder.");
  }
  ProcessStartInfo NodeInfo(string script,string extraArguments) {
   var psi=new ProcessStartInfo {FileName=FindNode(),Arguments="\""+Path.Combine(root,script)+"\""+extraArguments,WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,RedirectStandardOutput=true,RedirectStandardError=true};
   psi.EnvironmentVariables["LOD_DATA_DIR"]=dataRoot;psi.EnvironmentVariables["LOD_GAME_ROOT"]=gamePath.Text;
   psi.EnvironmentVariables["LOD_VIEWER_PORT"]=new Uri(baseUrl).Port.ToString();
   return psi;
  }
  Process Spawn(string file,bool logOutput) {
   var p=new Process {StartInfo=NodeInfo(file,""),EnableRaisingEvents=true};
   DataReceivedEventHandler logger=(s,e)=>{
    if(e.Data==null)return;
    try{File.AppendAllText(Path.Combine(dataRoot,"desktop-capture.log"),DateTime.Now.ToString("s")+" "+e.Data+Environment.NewLine);}catch{}
    if(e.Data.IndexOf("Error",StringComparison.OrdinalIgnoreCase)>=0||e.Data.IndexOf("Unable to access",StringComparison.OrdinalIgnoreCase)>=0)lastCaptureError=e.Data;
   };
   p.OutputDataReceived+=logger;p.ErrorDataReceived+=logger;p.Start();p.BeginOutputReadLine();p.BeginErrorReadLine();return p;
  }
  async Task StartCapture() {
   if(OwnedCapture()||operationPending)return;operationPending=true;UpdateManagedControls();
   try{
    if(!File.Exists(Path.Combine(gamePath.Text,"GameAssembly.dll")))throw new FileNotFoundException("Choose the game installation folder first.");
    if(Process.GetProcessesByName("Legend of Defenders").Length==0)throw new InvalidOperationException("Open Legend of Defenders before starting capture.");
    if(captureProcess!=null){captureProcess.Dispose();captureProcess=null;}
    var stop=Path.Combine(dataRoot,"capture-stop.request");if(File.Exists(stop))File.Delete(stop);
    lastCaptureError="";replayMode=false;state.Clear();connection.Text="Starting capture…";summary.Text="Connecting to the running game…";
    // capture.mjs creates its own authenticated server. Starting a second server
    // here would produce an unrelated token and break ingestion.
    captureProcess=Spawn("capture.mjs",true);await Task.Delay(1200);
    if(captureProcess.HasExited)throw new InvalidOperationException(lastCaptureError.Length>0?lastCaptureError+"\r\nSee Data/desktop-capture.log. If the game runs elevated, run the meter with matching privileges.":"The collector stopped. See Data/desktop-capture.log for details.");
   }catch(Exception ex){lastCaptureError=ex.Message;MessageBox.Show(this,ex.Message,"Could not start capture",MessageBoxButtons.OK,MessageBoxIcon.Error);}
   finally{operationPending=false;UpdateManagedControls();}
   await Poll();
  }
  async Task StopCapture() {
   if(captureProcess==null)return;operationPending=true;UpdateManagedControls();
   try{
    if(!captureProcess.HasExited){
     File.WriteAllText(Path.Combine(dataRoot,"capture-stop.request"),"stop");
     for(int i=0;i<100&&!captureProcess.HasExited;i++)await Task.Delay(200);
     if(!captureProcess.HasExited){captureProcess.Kill();lastCaptureError="Collector required a forced stop. Written recordings remain in Data.";}
    }
    captureProcess.Dispose();captureProcess=null;
    var stop=Path.Combine(dataRoot,"capture-stop.request");if(File.Exists(stop))File.Delete(stop);
    state["connected"]=false;if(state.Count>1)Render();connection.Text="Capture stopped · recording saved";
   }catch(Exception ex){lastCaptureError=ex.Message;}
   finally{operationPending=false;UpdateManagedControls();}
  }
  async Task ChooseReplay() {
   using(var dialog=new OpenFileDialog {Title="Replay a combat recording",Filter="Combat recordings (*.ndjson)|*.ndjson|All files (*.*)|*.*",InitialDirectory=dataRoot,CheckFileExists=true}){
    if(dialog.ShowDialog(this)!=DialogResult.OK)return;
    operationPending=true;UpdateManagedControls();connection.Text="Replaying recording…";
    try{
     state=await ReadReplayFile(dialog.FileName);state["connected"]=false;replayMode=true;replayName=Path.GetFileName(dialog.FileName);lastCaptureError="";Render();
    }catch(Exception ex){MessageBox.Show(this,ex.Message,"Replay failed",MessageBoxButtons.OK,MessageBoxIcon.Error);}
    finally{operationPending=false;UpdateManagedControls();}
   }
  }
  async Task<Dictionary<string,object>> ReadReplayFile(string file) {
   using(var p=new Process {StartInfo=NodeInfo("replay.mjs"," \""+file+"\"")}){
    p.Start();var output=p.StandardOutput.ReadToEndAsync();var error=p.StandardError.ReadToEndAsync();
    await Task.WhenAll(output,error).ConfigureAwait(false);await Task.Run(()=>p.WaitForExit()).ConfigureAwait(false);
    if(p.ExitCode!=0)throw new InvalidOperationException(error.Result);
    return json.Deserialize<Dictionary<string,object>>(output.Result);
   }
  }
  async void HandleClosing(object sender,FormClosingEventArgs e) {
   if(allowClose)return;e.Cancel=true;if(closing||operationPending)return;closing=true;timer.Stop();await StopCapture();http.Dispose();allowClose=true;Close();
  }
 }
}
