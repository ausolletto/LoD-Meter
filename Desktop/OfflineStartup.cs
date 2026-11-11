using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
namespace LoDMeter {
 internal sealed class OfflineStartupOptions {
  internal string DataDirectory,SaveFile,Recording;
  internal static OfflineStartupOptions Parse(string[] args){
   var result=new OfflineStartupOptions();var seen=new HashSet<string>();
   for(int i=0;i<args.Length;i+=2){var key=args[i];if(key!="--data-dir"&&key!="--save"&&key!="--replay")throw new ArgumentException("Unknown option: "+key);if(!seen.Add(key)||i+1>=args.Length||String.IsNullOrWhiteSpace(args[i+1])||args[i+1].StartsWith("--"))throw new ArgumentException("Expected one path after "+key);var value=Path.GetFullPath(args[i+1]);if(key=="--data-dir")result.DataDirectory=value;else if(key=="--save")result.SaveFile=value;else result.Recording=value;}
   return result;
  }
 }
 public partial class MeterWindow {
  async Task OpenStartupFiles(string saveFile,string recording){
   if(String.IsNullOrEmpty(saveFile)&&String.IsNullOrEmpty(recording))return;
   if(OwnedCapture())throw new InvalidOperationException("Cannot load offline files while this app is capturing.");
   if(!String.IsNullOrEmpty(saveFile)&&!File.Exists(saveFile))throw new FileNotFoundException("Save reference was not found",saveFile);
   if(!String.IsNullOrEmpty(recording)&&!File.Exists(recording))throw new FileNotFoundException("Recording was not found",recording);
   operationPending=true;UpdateManagedControls();connection.Text="Loading offline combat files…";
   try{
    if(!String.IsNullOrEmpty(saveFile))await LoadSaveReference(saveFile);
    if(!String.IsNullOrEmpty(recording)){var loaded=await ReadReplayFile(recording);state=loaded;state["connected"]=false;loadedRecording=recording;replayName=Path.GetFileName(recording);replayMode=true;lastCaptureError="";Render();}
    var combat=Dict(Get(state,"combat"));var report=new Dictionary<string,object>{{"status","loaded"},{"pid",Process.GetCurrentProcess().Id},{"saveSha256",Get(Dict(Get(importedReference,"source")),"sha256")},{"presets",Rows(Get(importedReference,"presets")).Count},{"recording",loadedRecording},{"recordingSha256",Get(Dict(Get(state,"recording")),"sha256")},{"events",Get(Dict(Get(state,"recording")),"events")},{"replayMode",replayMode},{"ownedCaptureRunning",OwnedCapture()},{"lastKill",Get(combat,"lastKill")},{"presetMatch",Get(combat,"presetMatch")},{"heroRows",combatHeroes.Rows.Count},{"critRows",combatCrit.Rows.Count},{"overviewText",combatOverview.Text}};
    var file=Path.Combine(dataRoot,"offline-startup-"+Guid.NewGuid().ToString()+".json");using(var stream=new FileStream(file,FileMode.CreateNew))using(var writer=new StreamWriter(stream)){writer.Write(json.Serialize(report));}
   }finally{operationPending=false;UpdateManagedControls();}
  }
  void CheckOfflineStartup(Dictionary<string,object> report){
   var parsed=OfflineStartupOptions.Parse(new []{"--save",Path.Combine(dataRoot,"save.sqlite"),"--replay",Path.Combine(dataRoot,"capture.ndjson"),"--data-dir",dataRoot});if(parsed.SaveFile==null||parsed.Recording==null||parsed.DataDirectory!=dataRoot)throw new InvalidOperationException("Offline startup options failed");
   foreach(var args in new []{new []{"--save"},new []{"--capture","x"},new []{"--replay","x","--replay","y"}}){bool rejected=false;try{OfflineStartupOptions.Parse(args);}catch(ArgumentException){rejected=true;}if(!rejected)throw new InvalidOperationException("Unsafe startup option accepted");}
   var original=state;var oldReplay=replayMode;var oldName=replayName;var oldFile=loadedRecording;
   try{var pending=OpenStartupFiles(null,Path.Combine(root,"samples","combat-analysis-synthetic.ndjson"));var deadline=DateTime.UtcNow.AddSeconds(20);while(!pending.IsCompleted&&DateTime.UtcNow<deadline){Application.DoEvents();System.Threading.Thread.Sleep(10);}if(!pending.IsCompleted)throw new TimeoutException("Offline startup timed out");pending.GetAwaiter().GetResult();if(!replayMode||OwnedCapture()||!combatOverview.Text.Contains("Dragon Mom")||Num(Get(Dict(Get(state,"recording")),"events"))!=7)throw new InvalidOperationException("Offline startup did not bind the requested recording");report["offlineStartupReplay"]=true;report["offlineStartupNeverCaptures"]=true;report["offlineStartupArgumentValidation"]=true;}
   finally{state=original;replayMode=oldReplay;replayName=oldName;loadedRecording=oldFile;Render();}
  }
 }
}
