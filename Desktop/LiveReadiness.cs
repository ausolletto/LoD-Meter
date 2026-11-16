using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace LoDMeter {
 public partial class MeterWindow {
  Button readinessButton;
  Label readinessLabel;
  Dictionary<string,object> readinessReport;
  string readinessFolder="";
  string readinessSessionId="";
  DateTime? lastLiveResponse;

  static bool ReadinessAllowsStart(Dictionary<string,object> report){
   if(report==null||Num(Get(report,"schemaVersion"))!=1||!(Get(report,"canStart") is bool))throw new InvalidDataException("Unsupported capture preflight report.");
   var checks=Rows(Get(report,"checks"));
   if(checks.Count==0||checks.Any(c=>String.IsNullOrEmpty(Str(Get(c,"id")))||!new[]{"pass","fail"}.Contains(Str(Get(c,"status")))))throw new InvalidDataException("Capture preflight checks are missing or malformed.");
   var ready=Yes(Get(report,"canStart"));
   if(ready&&checks.Any(c=>Str(Get(c,"status"))!="pass"))throw new InvalidDataException("Conflicting capture preflight result.");
   return ready;
  }
  void ApplyReadiness(Dictionary<string,object> report){
   var ready=ReadinessAllowsStart(report);readinessReport=report;readinessFolder=gamePath.Text;
   var installed=Dict(Get(report,"installedBuild"));var supported=Dict(Get(report,"supportedBuild"));
   var actual=Str(Get(installed,"steamBuildId"));var expected=Str(Get(supported,"steamBuildId"));
   var blocker=Rows(Get(report,"checks")).FirstOrDefault(c=>Str(Get(c,"status"))=="fail");
   readinessLabel.Text=(ready?"Preflight passed":"Capture blocked")+" · installed build "+(actual.Length>0?actual:"unknown")+" · supported "+(expected.Length>0?expected:"unknown")+(blocker==null?" · checked without attachment": " · "+Str(Get(blocker,"message")));
   readinessLabel.ForeColor=ready?Color.FromArgb(104,220,176):Color.FromArgb(245,190,105);
   UpdateManagedControls();
  }
  void InvalidateReadiness(){
   readinessReport=null;readinessFolder="";
   if(readinessLabel!=null){readinessLabel.Text="Capture not checked · Check capture inspects compatibility without attaching.";readinessLabel.ForeColor=muted;}
   UpdateManagedControls();
  }
  string ReadinessText(){
   if(readinessReport==null)return readinessLabel.Text;
   var lines=new List<string>{readinessLabel.Text,"","No game attachment was performed. Start capture rechecks every requirement.","Checked: "+Str(Get(readinessReport,"checkedAt")),""};
   foreach(var build in new[]{"installedBuild","supportedBuild"}){
    var item=Dict(Get(readinessReport,build));lines.Add(build=="installedBuild"?"Installed game":"Supported capture build");
    foreach(var key in new[]{"steamBuildId","assemblySha256","metadataSha256"})lines.Add("  "+key+": "+(String.IsNullOrEmpty(Str(Get(item,key)))?"Unavailable":Str(Get(item,key))));
    lines.Add("");
   }
   foreach(var check in Rows(Get(readinessReport,"checks"))){lines.Add(Str(Get(check,"status")).ToUpperInvariant()+" · "+Str(Get(check,"label")));lines.Add(Str(Get(check,"message")));var extra=Get(check,"details");if(extra!=null)lines.Add(extra is string?(string)extra:json.Serialize(extra));lines.Add("");}
   var limits=Get(readinessReport,"limitations") as System.Collections.IEnumerable;
   if(limits!=null){lines.Add("Remaining limits");foreach(var limit in limits)lines.Add("• "+Str(limit));}
   return String.Join(Environment.NewLine,lines);
  }
  void ShowReadiness(){
   using(var dialog=new Form {Text="Capture readiness · no attachment",Size=new Size(860,650),MinimumSize=new Size(650,420),StartPosition=FormStartPosition.CenterParent,BackColor=bg,ForeColor=text,Font=Font}){
    var content=Box();content.Text=ReadinessText();content.Font=new Font("Segoe UI",10);content.Padding=new Padding(12);
    var close=Button("Close");close.DialogResult=DialogResult.OK;var actions=new FlowLayoutPanel {Dock=DockStyle.Bottom,Height=48,FlowDirection=FlowDirection.RightToLeft};actions.Controls.Add(close);dialog.Controls.Add(content);dialog.Controls.Add(actions);dialog.AcceptButton=close;dialog.CancelButton=close;dialog.ShowDialog(this);
   }
  }
  static async Task<string> ReadBoundedPreflightOutput(StreamReader reader){
   var text=new StringBuilder();var buffer=new char[4096];int read;
   while((read=await reader.ReadAsync(buffer,0,buffer.Length))>0){if(text.Length+read>262144)throw new IOException("Capture preflight output exceeded its 256 KiB limit.");text.Append(buffer,0,read);}
   return text.ToString();
  }
  ProcessStartInfo PrepareReadinessProcess(){
   readinessSessionId=Guid.NewGuid().ToString();var info=NodeInfo("capture-preflight.mjs"," --json");
   info.EnvironmentVariables["LOD_CAPTURE_SESSION_ID"]=readinessSessionId;
   info.EnvironmentVariables["LOD_TEMP_DIR"]=Path.Combine(dataRoot,"temp-"+readinessSessionId);
   return info;
  }
  async Task<Dictionary<string,object>> ReadCaptureReadiness(){
   using(var child=new Process {StartInfo=PrepareReadinessProcess()}){
    bool started=false;
    try{
     started=child.Start();var output=ReadBoundedPreflightOutput(child.StandardOutput);var error=ReadBoundedPreflightOutput(child.StandardError);var deadline=DateTime.UtcNow.AddSeconds(30);
     while(!child.HasExited){if(output.IsFaulted)await output;if(error.IsFaulted)await error;if(DateTime.UtcNow>=deadline)throw new TimeoutException("Capture preflight exceeded 30 seconds; no attachment was attempted.");await Task.Delay(100);}
     var streams=Task.WhenAll(output,error);if(await Task.WhenAny(streams,Task.Delay(2000))!=streams)throw new IOException("Capture preflight output did not close.");await streams;
     if(child.ExitCode!=0&&child.ExitCode!=2)throw new IOException("Capture preflight failed (exit "+child.ExitCode+"): "+error.Result);
     var report=json.Deserialize<Dictionary<string,object>>(output.Result);var ready=ReadinessAllowsStart(report);
     if((child.ExitCode==0)!=ready)throw new InvalidDataException("Capture preflight exit status disagrees with its report.");return report;
    }finally{
     // Only this no-attach helper is ours. Never enumerate or terminate another process.
     if(started&&!child.HasExited){child.Kill();child.WaitForExit(2000);}
    }
   }
  }
  async Task<bool> RefreshReadiness(){
   readinessLabel.Text="Checking game build, storage and capture conflicts · no attachment…";
   try{ApplyReadiness(await ReadCaptureReadiness());return ReadinessAllowsStart(readinessReport);}
    catch(Exception ex){
     var check=new Dictionary<string,object>{{"id","preflight"},{"label","Read-only preflight"},{"status","fail"},{"message",ex.Message}};
     ApplyReadiness(new Dictionary<string,object>{{"schemaVersion",1},{"canStart",false},{"checkedAt",DateTime.UtcNow.ToString("o")},{"checks",new[]{check}}});return false;
    }
  }
  async Task CheckCaptureReadiness(){
   if(OwnedCapture()||operationPending||closing)return;operationPending=true;UpdateManagedControls();
   try{await RefreshReadiness();ShowReadiness();}finally{operationPending=false;UpdateManagedControls();}
  }
  void AcceptLiveState(Dictionary<string,object> candidate){
   var session=Str(Get(Dict(Get(candidate,"capture")),"sessionId"));
   if(String.IsNullOrEmpty(ownedSessionId)||session!=ownedSessionId)throw new InvalidDataException("Live response belongs to a different or unidentified capture session.");
   state=candidate;lastLiveResponse=DateTime.UtcNow;Render();
  }
  void ShowLiveUnavailable(string reason){
   if(state.Count>0){state["connected"]=false;Render();}
   connection.Text="Live data unavailable · "+(lastLiveResponse.HasValue?"last response "+Math.Max(0,(int)(DateTime.UtcNow-lastLiveResponse.Value).TotalSeconds)+" s ago":"waiting for this session");
   connection.ForeColor=Color.FromArgb(245,190,105);processLabel.Text=reason+" · collector status and stop control remain active.";
  }
  void CheckLiveReadiness(Dictionary<string,object> report){
   if(desktopShell.RowStyles[1].Height<88)throw new InvalidOperationException("Restoring normal layout clipped capture readiness.");
   var original=state;var originalReplay=replayMode;var originalReadiness=readinessReport;var originalFolder=readinessFolder;var originalSession=ownedSessionId;var originalCandidate=readinessSessionId;var originalLabel=readinessLabel.Text;
   var check=new Dictionary<string,object>{{"id","game-build"},{"label","Game build"},{"status","fail"},{"message","Installed game differs from supported capture build."}};
   var fixture=new Dictionary<string,object>{{"schemaVersion",1},{"canStart",false},{"installedBuild",new Dictionary<string,object>{{"steamBuildId","26682698"}}},{"supportedBuild",new Dictionary<string,object>{{"steamBuildId","26540892"}}},{"checks",new[]{check}}};
   try{
    replayMode=true;ApplyReadiness(fixture);
    if(startButton.Enabled||!readinessLabel.Text.Contains("Capture blocked")||!readinessLabel.Text.Contains("26682698")||!readinessLabel.Text.Contains("26540892")||state!=original||!replayMode)throw new InvalidOperationException("Blocked preflight changed replay data or allowed capture.");
    if(!ReadinessText().Contains("Installed game differs"))throw new InvalidOperationException("Preflight blocker details were hidden.");
    fixture["canStart"]=true;Rows(Get(fixture,"checks"))[0]["status"]="pass";ApplyReadiness(fixture);
    if(!startButton.Enabled||!readinessLabel.Text.Contains("Preflight passed"))throw new InvalidOperationException("Passing preflight did not enable explicit start.");
    bool rejected=false;Rows(Get(fixture,"checks"))[0]["status"]="fail";try{ReadinessAllowsStart(fixture);}catch(InvalidDataException){rejected=true;}if(!rejected)throw new InvalidOperationException("Conflicting preflight report was accepted.");
    ownedSessionId="expected-session";rejected=false;try{AcceptLiveState(new Dictionary<string,object>{{"capture",new Dictionary<string,object>{{"sessionId","other-session"}}}});}catch(InvalidDataException){rejected=true;}if(!rejected||state!=original)throw new InvalidOperationException("Wrong-session live response changed accounting.");
    var first=PrepareReadinessProcess();var second=PrepareReadinessProcess();var firstId=first.EnvironmentVariables["LOD_CAPTURE_SESSION_ID"];var secondId=second.EnvironmentVariables["LOD_CAPTURE_SESSION_ID"];
    if(firstId==secondId||firstId==ownedSessionId||secondId==ownedSessionId||secondId!=readinessSessionId||second.EnvironmentVariables["LOD_TEMP_DIR"]!=Path.Combine(dataRoot,"temp-"+secondId)||ownedSessionId!="expected-session")throw new InvalidOperationException("Repeated readiness check reused prior capture paths or changed its identity.");
    report["captureReadinessBlocksMismatch"]=true;report["captureReadinessPreservesReplay"]=true;report["captureReadinessRejectsMalformedReport"]=true;report["captureReadinessRequiresExplicitStart"]=captureProcess==null;report["liveSessionIdentityChecked"]=true;report["repeatedReadinessUsesFreshSession"]=true;
   }finally{state=original;replayMode=originalReplay;ownedSessionId=originalSession;readinessSessionId=originalCandidate;readinessReport=originalReadiness;readinessFolder=originalFolder;readinessLabel.Text=originalLabel;readinessLabel.ForeColor=muted;UpdateManagedControls();}
  }
 }
}
