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
  string ownedSessionId="";

  void CheckExternalHistory(Dictionary<string,object> report){var file=Path.Combine(dataRoot,"saved-history.json");File.WriteAllText(file,"{\"battles\":[{\"displayTitle\":\"Synthetic external history\",\"heroes\":[]}]}");LoadHistory();if(battles.Count!=1||Str(Get(battles[0],"displayTitle"))!="Synthetic external history")throw new InvalidOperationException("External history was not preserved/read from data directory.");File.Delete(file);report["externalHistoryOutsideVersions"]=true;}
  internal static void RunPackageCheck(string reportFile) {
   var report=new Dictionary<string,object>();
   var checkData=Path.Combine(Path.GetTempPath(),"lod-package-check-"+Guid.NewGuid().ToString());
   try{
    using(var window=new MeterWindow(checkData)){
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
     window.CheckExternalHistory(report);window.CheckFarmingReport(report);window.CheckUpdateReport(report);
     window.CheckDiagnosticsReport(report);
     window.CheckCombatReport(report);window.CheckOfflineStartup(report);window.CheckLiveReadiness(report);
     if(CaptureResultLabel(new Dictionary<string,object>{{"status","fatal"},{"complete",false}}).Contains("complete")||!CaptureResultLabel(new Dictionary<string,object>{{"status","incomplete"},{"complete",false}}).Contains("incomplete"))throw new InvalidOperationException("Failed capture status was displayed as successful.");
     report["captureFailureLabels"]=true;
     window.CheckOwnedProcessStop(report);
     if(Environment.GetEnvironmentVariable("LOD_RENDER_PREVIEW")=="1"){
      var previewSave=Environment.GetEnvironmentVariable("LOD_RENDER_SAVE");if(!String.IsNullOrEmpty(previewSave))window.LoadSaveReference(previewSave).GetAwaiter().GetResult();
      var previewReference=Environment.GetEnvironmentVariable("LOD_RENDER_REFERENCE");if(!String.IsNullOrEmpty(previewReference)){window.importedReference=window.json.Deserialize<Dictionary<string,object>>(File.ReadAllText(previewReference));window.referenceFile=previewReference;window.RenderSaveReference();}
      var previewRecording=Environment.GetEnvironmentVariable("LOD_RENDER_RECORDING");if(!String.IsNullOrEmpty(previewRecording)){window.state=window.ReadReplayFile(previewRecording).GetAwaiter().GetResult();window.replayName=Path.GetFileName(previewRecording);window.Render();}
      window.StartPosition=FormStartPosition.Manual;window.Location=new Point(-32000,-32000);window.ShowInTaskbar=false;window.Show();window.timer.Stop();Application.DoEvents();
      window.Size=new Size(1580,1000);window.combatViews.SelectedIndex=0;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-overview.png"));window.combatViews.SelectedIndex=1;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-heroes.png"));window.combatViews.SelectedIndex=2;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-critical-hits.png"));window.combatViews.SelectedIndex=3;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-history.png"));window.combatViews.SelectedIndex=4;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-routes.png"));window.combatViews.SelectedIndex=5;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-unknown-kills.png"));window.combatViews.SelectedIndex=6;window.ExportReportPreview("Combat analysis",Path.Combine(Path.GetDirectoryName(reportFile),"combat-sources.png"));window.combatViews.SelectedIndex=0;
      window.ExportReportPreview("Breakdown",Path.Combine(Path.GetDirectoryName(reportFile),"breakdown-preview.png"));
      window.effectGrouping.SelectedIndex=0;window.ExportReportPreview("Effects",Path.Combine(Path.GetDirectoryName(reportFile),"effects-preview.png"));
      window.ExportReportPreview("Reconciliation",Path.Combine(Path.GetDirectoryName(reportFile),"reconciliation-preview.png"));
      window.ExportReportPreview("Mechanics",Path.Combine(Path.GetDirectoryName(reportFile),"mechanics-preview.png"));
      window.ExportReportPreview("Diagnostics",Path.Combine(Path.GetDirectoryName(reportFile),"diagnostics-preview.png"));
      window.ExportReportPreview("Boss & defense",Path.Combine(Path.GetDirectoryName(reportFile),"boss-preview.png"));
      window.farmingViews.SelectedIndex=1;window.ExportReportPreview("Farming",Path.Combine(Path.GetDirectoryName(reportFile),"rift-profit-preview.png"));
      window.compactToggle.Checked=true;window.ExportReportPreview("Breakdown",Path.Combine(Path.GetDirectoryName(reportFile),"compact-preview.png"));
     }
     report["nativeWindowConstructed"]=true;report["bundledNodeResolved"]=true;report["systemNodeRequired"]=false;report["gameAttached"]=false;report["passed"]=true;
     File.WriteAllText(reportFile,window.json.Serialize(report));
    }
   }catch(Exception ex){report["passed"]=false;report["error"]=ex.ToString();File.WriteAllText(reportFile,new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(report));Environment.ExitCode=1;}
   finally{if(Path.GetFullPath(checkData).StartsWith(Path.GetFullPath(Path.GetTempPath()),StringComparison.OrdinalIgnoreCase)&&Directory.Exists(checkData))Directory.Delete(checkData,true);}
  }

  void CheckOwnedProcessStop(Dictionary<string,object> report){
   var original=state;ownedSessionId=Guid.NewGuid().ToString();
   var unrelatedInfo=NodeInfo("desktop-lifecycle-fixture.mjs"," unrelated");unrelatedInfo.RedirectStandardInput=true;
   using(var unrelated=new Process{StartInfo=unrelatedInfo}){
    try{
     unrelated.Start();var unrelatedReady=unrelated.StandardOutput.ReadLineAsync();if(!unrelatedReady.Wait(5000)||unrelatedReady.Result!="fixture-ready")throw new IOException("Unrelated self-test child failed to start.");
     captureProcess=new Process{StartInfo=NodeInfo("desktop-lifecycle-fixture.mjs"," owned")};captureProcess.Start();
     var ownedReady=captureProcess.StandardOutput.ReadLineAsync();if(!ownedReady.Wait(5000)||ownedReady.Result!="fixture-ready")throw new IOException("Owned self-test collector failed to start.");
     var stop=StopCapture();var deadline=DateTime.UtcNow.AddSeconds(15);
     while(!stop.IsCompleted&&DateTime.UtcNow<deadline){Application.DoEvents();System.Threading.Thread.Sleep(10);}
     if(!stop.IsCompleted)throw new TimeoutException("Owned collector stop timed out in package self-test.");stop.GetAwaiter().GetResult();
     if(unrelated.HasExited)throw new InvalidOperationException("Stopping capture terminated an unrelated process.");
     var result=Dict(Get(state,"capture"));
     if(captureProcess!=null||!Yes(Get(result,"complete"))||Str(Get(result,"status"))!="stopped_by_user"||Num(Get(state,"totalDamage"))!=100)throw new InvalidOperationException("Owned collector stop/replay status did not match.");
     report["ownedCollectorStopped"]=true;report["unrelatedProcessPreserved"]=true;report["stoppedRecordingReplayed"]=true;
    }finally{
     // Both references below were launched by this self-test, never discovered
     // by name. They are unrelated to the user's installed meter and game.
     if(captureProcess!=null){if(!captureProcess.HasExited){captureProcess.Kill();captureProcess.WaitForExit();}captureProcess.Dispose();captureProcess=null;}
     if(!unrelated.HasExited){unrelated.StandardInput.WriteLine("exit");if(!unrelated.WaitForExit(2000)){unrelated.Kill();unrelated.WaitForExit();}}
     ownedSessionId="";lastCaptureError="";state=original;Render();
    }
   }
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
   var row=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=6,RowCount=2,Padding=new Padding(0,6,0,6) };
   row.RowStyles.Add(new RowStyle(SizeType.Absolute,40));row.RowStyles.Add(new RowStyle(SizeType.Percent,100));
   row.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
   foreach(var width in new []{120,165,155,140,10})row.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,width));
   gamePath=new TextBox { Dock=DockStyle.Fill,ReadOnly=true,BackColor=panel,ForeColor=text,BorderStyle=BorderStyle.FixedSingle,AccessibleName="Game installation folder" };
   browseButton=Button("Game folder");browseButton.Width=110;browseButton.Click+=(s,e)=>ChooseGameFolder();
   replayButton=Button("Replay recording…");replayButton.Width=155;replayButton.Click+=async(s,e)=>await ChooseReplay();
   recordingsButton=Button("Open recordings");recordingsButton.Width=145;recordingsButton.Click+=(s,e)=>Process.Start(new ProcessStartInfo {FileName=dataRoot,UseShellExecute=true});
   readinessButton=Button("Check capture");readinessButton.Width=130;readinessButton.Click+=async(s,e)=>await CheckCaptureReadiness();
   readinessLabel=new Label {Dock=DockStyle.Fill,AutoEllipsis=true,ForeColor=muted,Text="Capture not checked · Check capture inspects compatibility without attaching.",Padding=new Padding(0,4,0,0)};
   row.Controls.Add(gamePath,0,0);row.Controls.Add(browseButton,1,0);row.Controls.Add(replayButton,2,0);row.Controls.Add(recordingsButton,3,0);
   row.Controls.Add(readinessButton,4,0);row.Controls.Add(readinessLabel,0,1);row.SetColumnSpan(readinessLabel,6);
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
    InvalidateReadiness();
    File.WriteAllText(Path.Combine(dataRoot,"desktop-settings.json"),json.Serialize(new Dictionary<string,object>{{"gameFolder",gamePath.Text}}));
   }
  }
  bool OwnedCapture(){return captureProcess!=null&&!captureProcess.HasExited;}
  void UpdateManagedControls() {
   var owned=OwnedCapture();var blocked=readinessReport!=null&&readinessFolder==gamePath.Text&&!Yes(Get(readinessReport,"canStart"));startButton.Enabled=!owned&&!operationPending&&!closing&&!blocked;stopButton.Enabled=owned&&!operationPending&&!closing;
   browseButton.Enabled=!owned&&!operationPending;replayButton.Enabled=!owned&&!operationPending;
   if(readinessButton!=null)readinessButton.Enabled=!owned&&!operationPending&&!closing;
   if(importSaveButton!=null)importSaveButton.Enabled=!owned&&!operationPending&&!closing;
   processLabel.Text=owned?"Recording to "+dataRoot+". Closing this app stops its collector.":lastCaptureError.Length>0?lastCaptureError:replayMode?"Recorded events · replay does not attach to the game.":"Check capture to verify the installed game before starting.";
  }
  async Task Poll() {
   if(polling||closing||replayMode||operationPending)return;polling=true;
   try{
    if(OwnedCapture()){
     var requestedSession=ownedSessionId;var raw=await http.GetStringAsync(baseUrl+"/api/state");
     if(!OwnedCapture()||operationPending||replayMode||requestedSession!=ownedSessionId)return;
     AcceptLiveState(json.Deserialize<Dictionary<string,object>>(raw));
    }else{
     if(captureProcess!=null&&captureProcess.HasExited)await FinishOwnedCapture();
     if(state.Count>0){state["connected"]=false;Render();}
     else{connection.Text="No capture running";summary.Text="Check capture verifies the installed game without attaching.\r\nReplay recording opens an existing NDJSON capture.";}
     UpdateManagedControls();
     if(!String.IsNullOrEmpty(ownedSessionId)&&Get(state,"capture") is Dictionary<string,object>)connection.Text=CaptureResultLabel((Dictionary<string,object>)Get(state,"capture"));
    }
   }catch(Exception ex){UpdateManagedControls();if(OwnedCapture())ShowLiveUnavailable(ex.Message);else connection.Text="Capture stopped";}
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
   var childTemp=Path.Combine(dataRoot,"runtime-temp");Directory.CreateDirectory(childTemp);
   psi.EnvironmentVariables["TEMP"]=childTemp;psi.EnvironmentVariables["TMP"]=childTemp;psi.EnvironmentVariables["TMPDIR"]=childTemp;
   psi.EnvironmentVariables["NODE_DISABLE_COMPILE_CACHE"]="1";
   psi.EnvironmentVariables["LOD_VIEWER_PORT"]=new Uri(baseUrl).Port.ToString();
   if(!String.IsNullOrEmpty(ownedSessionId))psi.EnvironmentVariables["LOD_CAPTURE_SESSION_ID"]=ownedSessionId;
   if(script=="capture.mjs"&&!String.IsNullOrEmpty(ownedSessionId))psi.EnvironmentVariables["LOD_TEMP_DIR"]=Path.Combine(dataRoot,"temp-"+ownedSessionId);
   psi.EnvironmentVariables["LOD_PARENT_PID"]=Process.GetCurrentProcess().Id.ToString();
   return psi;
  }
  Process Spawn(string file,bool logOutput) {
   var p=new Process {StartInfo=NodeInfo(file,""),EnableRaisingEvents=true};
   DataReceivedEventHandler logger=(s,e)=>{
    if(e.Data==null)return;
    try{var log=Path.Combine(dataRoot,"desktop-capture-"+ownedSessionId+".log");var line=DateTime.Now.ToString("s")+" "+e.Data+Environment.NewLine;if((File.Exists(log)?new FileInfo(log).Length:0)+System.Text.Encoding.UTF8.GetByteCount(line)>4*1024*1024){lastCaptureError="Desktop diagnostic log limit reached; further console output omitted. Capture journals are separate.";return;}File.AppendAllText(log,line);}catch{lastCaptureError="Desktop diagnostic log write failed; inspect the capture manifest.";}
    if(e.Data.IndexOf("Error",StringComparison.OrdinalIgnoreCase)>=0||e.Data.IndexOf("Unable to access",StringComparison.OrdinalIgnoreCase)>=0)lastCaptureError=e.Data;
   };
   p.OutputDataReceived+=logger;p.ErrorDataReceived+=logger;p.Start();p.BeginOutputReadLine();p.BeginErrorReadLine();return p;
  }
  async Task StartCapture() {
   if(OwnedCapture()||operationPending)return;operationPending=true;UpdateManagedControls();
   try{
    // Recheck immediately before every explicit start; cached readiness never authorizes attachment.
    // Preserve replay and its accounting when any read-only check fails.
    if(!await RefreshReadiness()){ShowReadiness();return;}
    if(captureProcess!=null){captureProcess.Dispose();captureProcess=null;}
    ownedSessionId=readinessSessionId;lastLiveResponse=null;
    lastCaptureError="";replayMode=false;state.Clear();connection.Text="Starting capture…";summary.Text="Connecting to the running game…";
    // capture.mjs creates its own authenticated server. Starting a second server
    // here would produce an unrelated token and break ingestion.
    captureProcess=Spawn("capture.mjs",true);await Task.Delay(1200);
    if(captureProcess.HasExited)throw new InvalidOperationException((lastCaptureError.Length>0?lastCaptureError:"The collector stopped.")+"\r\nSee "+Path.Combine(dataRoot,"desktop-capture-"+ownedSessionId+".log")+" for details.");
   }catch(Exception ex){lastCaptureError=ex.Message;MessageBox.Show(this,ex.Message,"Could not start capture",MessageBoxButtons.OK,MessageBoxIcon.Error);}
   finally{operationPending=false;UpdateManagedControls();}
   await Poll();
  }
  async Task StopCapture() {
   if(captureProcess==null)return;operationPending=true;UpdateManagedControls();
   bool forced=false;
   try{
    if(!captureProcess.HasExited){
     File.WriteAllText(Path.Combine(dataRoot,"capture-stop-"+ownedSessionId+".request"),"stop");
     for(int i=0;i<300&&!captureProcess.HasExited;i++)await Task.Delay(200);
     // This is exclusively the Process object returned by our Spawn call. Never
     // enumerate/kill by name, kill a process tree, or signal a different collector.
     if(!captureProcess.HasExited){forced=true;captureProcess.Kill();await Task.Run(()=>captureProcess.WaitForExit());lastCaptureError="Collector required a forced stop. Capture is incomplete; recover to a new file.";}
    }
    await FinishOwnedCapture(forced);
    var stop=Path.Combine(dataRoot,"capture-stop-"+ownedSessionId+".request");if(File.Exists(stop))File.Delete(stop);
   }catch(Exception ex){lastCaptureError=ex.Message;}
   finally{operationPending=false;UpdateManagedControls();}
  }
  static string CaptureResultLabel(Dictionary<string,object> result){
   var status=Str(Get(result,"status"));
   if(Yes(Get(result,"complete"))&&status=="completed")return "Capture completed · recording saved";
   if(Yes(Get(result,"complete"))&&status=="stopped_by_user")return "Capture stopped by user · recording saved";
   return status=="fatal"?"Capture failed · evidence retained":"Capture incomplete · recovery may be required";
  }
  async Task FinishOwnedCapture(bool forced=false){
   if(captureProcess==null||!captureProcess.HasExited)return;
   var child=captureProcess;captureProcess=null;child.Dispose();
   if(String.IsNullOrEmpty(ownedSessionId))return;
   var raw=Path.Combine(dataRoot,"capture-"+ownedSessionId+".ndjson");var manifest=raw+".session.json";
   try{
    if(!File.Exists(manifest))throw new IOException("Collector exited before creating its session manifest.");
    Dictionary<string,object> result;
    using(var p=new Process{StartInfo=NodeInfo("mark-interrupted.mjs"," \""+manifest+"\" \""+ownedSessionId+"\""+(forced?" --forced":""))}){
     p.Start();var output=p.StandardOutput.ReadToEndAsync();var error=p.StandardError.ReadToEndAsync();await Task.WhenAll(output,error);await Task.Run(()=>p.WaitForExit());
     if(p.ExitCode!=0)throw new IOException(error.Result);result=json.Deserialize<Dictionary<string,object>>(output.Result);
    }
    if(File.Exists(raw)){state=await ReadReplayFile(raw);if(Get(state,"capture") is Dictionary<string,object>)result=(Dictionary<string,object>)Get(state,"capture");}
    else if(Yes(Get(result,"complete")))throw new IOException("Completed capture file is missing.");
    state["capture"]=result;state["connected"]=false;
    if(!Yes(Get(result,"complete")))lastCaptureError=CaptureResultLabel(result)+". "+Str(Get(result,"error"));
    Render();connection.Text=CaptureResultLabel(result);
   }catch(Exception ex){lastCaptureError="Capture incomplete: "+ex.Message;state["connected"]=false;state["capture"]=new Dictionary<string,object>{{"status","incomplete"},{"complete",false},{"error",ex.Message}};state["quality"]=new Dictionary<string,object>{{"complete",false}};connection.Text="Capture incomplete · original evidence retained";}
  }
  async Task ChooseReplay() {
   using(var dialog=new OpenFileDialog {Title="Replay a combat recording",Filter="Combat recordings (*.ndjson)|*.ndjson|All files (*.*)|*.*",InitialDirectory=dataRoot,CheckFileExists=true}){
    if(dialog.ShowDialog(this)!=DialogResult.OK)return;
    operationPending=true;UpdateManagedControls();connection.Text="Replaying recording…";
    try{
     state=await ReadReplayFile(dialog.FileName);loadedRecording=dialog.FileName;state["connected"]=false;replayMode=true;replayName=Path.GetFileName(dialog.FileName);lastCaptureError="";Render();
    }catch(Exception ex){MessageBox.Show(this,ex.Message,"Replay failed",MessageBoxButtons.OK,MessageBoxIcon.Error);}
    finally{operationPending=false;UpdateManagedControls();}
   }
  }
  async Task<Dictionary<string,object>> ReadReplayFile(string file) {
   using(var p=new Process {StartInfo=NodeInfo("replay.mjs"," \""+file+"\""+(String.IsNullOrEmpty(referenceFile)?"":" --reference \""+referenceFile+"\""))}){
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
