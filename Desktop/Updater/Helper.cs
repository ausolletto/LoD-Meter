using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Windows.Forms;
using System.Security.AccessControl;
using System.Security.Principal;
namespace LoDMeter.Update {
 static class Helper {
  static void Health(string stage) {
   var report=Path.Combine(Path.GetTempPath(),"lod-update-health-"+Guid.NewGuid().ToString("N")+".json");
   try{using(var p=Process.Start(new ProcessStartInfo{FileName=Path.Combine(stage,"LoD Meter.exe"),Arguments="--self-test \""+report+"\"",UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden})){if(!p.WaitForExit(120000)){p.Kill();throw new IOException("New-version self-test timed out; active version unchanged.");}if(p.ExitCode!=0||!File.Exists(report)||!File.ReadAllText(report).Contains("\"passed\":true"))throw new IOException("New-version self-test failed; active version unchanged.");}}finally{if(File.Exists(report))File.Delete(report);}
  }
  [STAThread] static int Main(string[] args) {
   Application.EnableVisualStyles();try{
    if(args.Length<2)throw new ArgumentException("Use --apply ROOT ZIP PARENT_PID PARENT_START_TICKS, --rollback ROOT or --bootstrap ROOT ZIP.");
    var mode=args[0];var root=Path.GetFullPath(args[1]);SafeFiles.NoLinks(root);if(root.IndexOf('"')>=0)throw new ArgumentException("Invalid installation path.");
    var drive=new DriveInfo(Path.GetPathRoot(root));if(drive.DriveType==DriveType.Network||drive.DriveFormat!="NTFS")throw new IOException("Managed updates require a local NTFS volume.");
    if(mode!="--apply"&&mode!="--rollback"&&mode!="--bootstrap")throw new ArgumentException("Unknown updater operation.");
    if(mode=="--apply"||(mode=="--rollback"&&args.Length==4)){
     if(args.Length!=(mode=="--apply"?5:4))throw new ArgumentException("Invalid update request.");int offset=mode=="--apply"?3:2;int pid=Int32.Parse(args[offset]);long ticks=Int64.Parse(args[offset+1]);try{using(var parent=Process.GetProcessById(pid)){if(parent.StartTime.ToUniversalTime().Ticks!=ticks||!parent.MainModule.FileName.StartsWith(root+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new IOException("Parent process identity changed.");if(!parent.WaitForExit(60000))throw new IOException("Meter did not close; update cancelled.");}}catch(ArgumentException){} // exited before helper obtained its handle
    }else if((mode=="--rollback"&&args.Length!=2)||(mode=="--bootstrap"&&args.Length!=3))throw new ArgumentException("Invalid updater arguments.");
    using(var mutex=new Mutex(false,@"Local\LoDMeter.ManagedUpdate")){if(!mutex.WaitOne(0))throw new IOException("Another update or startup is in progress.");try{
     Activity.EnsureIdle(0);
     if(MessageBox.Show("Approve "+mode.Substring(2)+" for LoD Meter in:\n"+root+"?\nThe game and all capture/research observers must remain closed.","LoD Meter update approval",MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return 2;
     var store=new Store(root,ReleaseTrust.PublicKey);
     if(mode=="--bootstrap"){
      if(Directory.Exists(root)&&Directory.GetFileSystemEntries(root).Length!=0)throw new IOException("First install requires a new, empty Managed directory. Existing meter installations are preserved.");Directory.CreateDirectory(root);
      var acl=new DirectorySecurity();acl.SetAccessRuleProtection(true,false);var owner=WindowsIdentity.GetCurrent().User;acl.SetOwner(owner);foreach(var sid in new[]{owner,new SecurityIdentifier(WellKnownSidType.LocalSystemSid,null),new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid,null)})acl.AddAccessRule(new FileSystemAccessRule(sid,FileSystemRights.FullControl,InheritanceFlags.ContainerInherit|InheritanceFlags.ObjectInherit,PropagationFlags.None,AccessControlType.Allow));Directory.SetAccessControl(root,acl);
      var zip=Path.GetFullPath(args[2]);var bytes=File.ReadAllBytes(zip+".json");var sig=File.ReadAllBytes(zip+".sig");store.Authenticate(bytes,sig);
      var data=Path.Combine(Directory.GetParent(root).FullName,"Recordings","Current");SafeFiles.NoLinks(data);Directory.CreateDirectory(data);
      store.Install(zip,bytes,sig,()=>Activity.EnsureIdle(0),Health,s=>{},data);
      File.Copy(System.Reflection.Assembly.GetExecutingAssembly().Location,store.At("LoD Meter Updater.exe"),false);
      var version=store.ReadState().active;File.Copy(Path.Combine(store.At("versions/"+version),"LoD Meter Launcher.exe"),store.At("LoD Meter Launcher.exe"),false);
      SafeFiles.Atomic(store.At("managed-install.json"),"{\"schema\":1,\"protocol\":1}");
     }else{
      if(!File.Exists(store.At("managed-install.json")))throw new IOException("Not a managed installation.");
      if(mode=="--rollback"){try{store.ReadState();}catch{store.Recover();}store.Rollback(()=>Activity.EnsureIdle(0));}else{store.Recover();var zip=Path.GetFullPath(args[2]);if(!zip.StartsWith(store.At("cache")+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new IOException("Update must be a verified cached package.");SafeFiles.NoLinks(zip);store.Install(zip,File.ReadAllBytes(zip+".json"),File.ReadAllBytes(zip+".sig"),()=>Activity.EnsureIdle(0),Health,s=>{});}
     }
     MessageBox.Show("Completed. Open LoD Meter using the Managed launcher.","LoD Meter");return 0;
    }finally{mutex.ReleaseMutex();}}
   }catch(Exception){MessageBox.Show("Update could not complete. Your recordings were not changed. The previous application version is retained. Use the launcher to recover, or follow docs/UPDATER.md. Check that the game is closed, credentials are valid and there is enough disk space.","LoD Meter update failed",MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}
  }
 }
}
