// Test harness only; never included in the application or helper executable.
using System;
using System.IO;
namespace LoDMeter.Update {
 static class VerifySignedPackage {
  static int Main(string[] args){try{var home=Path.Combine(Path.GetTempPath(),"ls-"+Guid.NewGuid().ToString("N").Substring(0,8));var root=Path.Combine(home,"Managed");Directory.CreateDirectory(root);var store=new Store(root,File.ReadAllText(args[0]));var zip=args[1];store.Install(zip,File.ReadAllBytes(zip+".json"),File.ReadAllBytes(zip+".sig"),()=>{},p=>{},p=>{},Path.Combine(home,"Recordings","Current"));store.VerifyVersion(store.ReadState().active);Console.WriteLine("PASS production packaging script: signature, ZIP and every file verified in an isolated test store; no game attachment.");return 0;}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
 }
}
