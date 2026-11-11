using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Windows.Forms;
namespace LoDMeter.Update {
 static class Launcher {
  [STAThread] static int Main(string[] args) {Application.EnableVisualStyles();try{
   if(args.Length!=0)throw new ArgumentException("Managed launcher takes no arguments.");
   using(var mutex=new Mutex(false,@"Local\LoDMeter.ManagedUpdate")){if(!mutex.WaitOne(0))throw new IOException("Update in progress.");try{
    using(var desktop=new Mutex(false,@"Local\LoDMeter.Desktop")){bool idle;try{idle=desktop.WaitOne(0);}catch(AbandonedMutexException){idle=true;}if(!idle)throw new IOException("Meter is already open.");desktop.ReleaseMutex();}
    var store=new Store(AppDomain.CurrentDomain.BaseDirectory,ReleaseTrust.PublicKey);InstallState state=null;
    try{state=store.ReadState();store.VerifyVersion(state.active);}catch{Activity.EnsureIdle(0);if(MessageBox.Show("Recover the verified backup application state? The game and capture/research processes must be closed.","Approve LoD Meter recovery",MessageBoxButtons.YesNo)!=DialogResult.Yes)return 2;if(state!=null&&state.previous!=null)store.Rollback(()=>Activity.EnsureIdle(0));else store.Recover();state=store.ReadState();store.VerifyVersion(state.active);}
    var exe=store.At("versions/"+state.active+"/LoD Meter.exe");var start=new ProcessStartInfo{FileName=exe,Arguments="--data-dir \""+state.dataDirectory+"\"",WorkingDirectory=Path.GetDirectoryName(exe),UseShellExecute=false};start.EnvironmentVariables["LOD_MANAGED_ROOT"]=store.Root;Process.Start(start);return 0;
   }finally{mutex.ReleaseMutex();}}
  }catch(Exception){MessageBox.Show("Managed startup failed integrity or recovery checks. Application versions and recordings were retained. Run the documented rollback command; no game hooks were installed.","LoD Meter recovery",MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}}
 }
}
