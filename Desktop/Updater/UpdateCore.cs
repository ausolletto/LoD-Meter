using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

namespace LoDMeter.Update {
 public sealed class Entry { public string path; public long size; public string sha256; }
 public sealed class Manifest {
  public int schema; public int protocol; public string version,channel,sourceCommit,sha256; public long size; public Entry[] files;
 }
 public sealed class InstallState { public int schema=1; public string active,previous,highest,dataDirectory,channel="stable"; }
 public sealed class ReleaseVersion : IComparable<ReleaseVersion> {
  public readonly long Major,Minor,Patch,Beta; public readonly string Text;
  public ReleaseVersion(string text) {
   var m=Regex.Match(text??"",@"^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-beta\.(0|[1-9][0-9]*))?$");
   if(!m.Success)throw new InvalidDataException("Unsupported release version.");
   Text=text;Major=Int64.Parse(m.Groups[1].Value);Minor=Int64.Parse(m.Groups[2].Value);Patch=Int64.Parse(m.Groups[3].Value);Beta=m.Groups[4].Success?Int64.Parse(m.Groups[4].Value):-1;
  }
  public int CompareTo(ReleaseVersion b) { foreach(var pair in new[]{new[]{Major,b.Major},new[]{Minor,b.Minor},new[]{Patch,b.Patch}}){int c=pair[0].CompareTo(pair[1]);if(c!=0)return c;}return Beta==b.Beta?0:Beta<0?1:b.Beta<0?-1:Beta.CompareTo(b.Beta); }
 }
 public static class SafeFiles {
  public static readonly JavaScriptSerializer Json=new JavaScriptSerializer {MaxJsonLength=16*1024*1024};
  public static string Hash(Stream stream) { using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-","").ToLowerInvariant(); }
  public static string HashFile(string path){using(var s=File.OpenRead(path))return Hash(s);}
  public static void NoLinks(string path) { for(var p=Path.GetFullPath(path);!String.IsNullOrEmpty(p);p=Path.GetDirectoryName(p))if((File.Exists(p)||Directory.Exists(p))&&(File.GetAttributes(p)&FileAttributes.ReparsePoint)!=0)throw new IOException("Linked paths are not permitted for managed updates."); }
  public static string Child(string root,string relative) {
   if(String.IsNullOrEmpty(relative)||relative.Contains('\\')||relative.Contains(':')||relative.StartsWith("/")||relative.Length>230)throw new InvalidDataException("Invalid package path.");
   foreach(var part in relative.Split('/'))if(part.Length==0||part=="."||part==".."||part.EndsWith(".")||part.EndsWith(" ")||part.IndexOfAny(Path.GetInvalidFileNameChars())>=0||Regex.IsMatch(part,@"^(CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])(?:\.|$)",RegexOptions.IgnoreCase))throw new InvalidDataException("Unsafe package path.");
   var path=Path.GetFullPath(Path.Combine(root,relative.Replace('/',Path.DirectorySeparatorChar)));var prefix=Path.GetFullPath(root).TrimEnd(Path.DirectorySeparatorChar)+Path.DirectorySeparatorChar;
   if(!path.StartsWith(prefix,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Path escapes managed directory.");NoLinks(path);return path;
  }
  public static void Atomic(string path,string content) {
   NoLinks(path);var temp=path+".new-"+Guid.NewGuid().ToString("N");
   using(var s=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)) { var b=new UTF8Encoding(false).GetBytes(content);s.Write(b,0,b.Length);s.Flush(true); }
   if(File.Exists(path))File.Replace(temp,path,path+".bak",true);else File.Move(temp,path);
  }
 }
 public sealed class Store {
  public readonly string Root; readonly string key;
  public Store(string root,string publicKey) {Root=Path.GetFullPath(root);key=publicKey;SafeFiles.NoLinks(Root);}
  public string At(string path){return SafeFiles.Child(Root,path);}
  public Manifest Authenticate(byte[] bytes,byte[] signature) {
   if(bytes.Length>16*1024*1024||signature.Length>1024||String.IsNullOrWhiteSpace(key))throw new InvalidDataException("Update trust has not been provisioned.");
   using(var rsa=new RSACryptoServiceProvider()){rsa.PersistKeyInCsp=false;rsa.FromXmlString(key);if(rsa.KeySize<3072||!rsa.VerifyData(bytes,CryptoConfig.MapNameToOID("SHA256"),signature))throw new CryptographicException("Update signature rejected.");}
   var m=SafeFiles.Json.Deserialize<Manifest>(new UTF8Encoding(false,true).GetString(bytes));new ReleaseVersion(m.version);
   if(m.schema!=1||m.protocol!=1||!(m.channel=="stable"||m.channel=="beta")||((m.channel=="beta")!=(new ReleaseVersion(m.version).Beta>=0))||!Regex.IsMatch(m.sourceCommit??"","^[0-9a-f]{40}$")||m.size<=0||m.size>1024L*1024*1024||!Digest(m.sha256)||m.files==null||m.files.Length==0||m.files.Length>50000)throw new InvalidDataException("Unsupported signed manifest.");
   long total=0;var paths=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
   foreach(var f in m.files){SafeFiles.Child(At("versions"),f.path);if(!paths.Add(f.path)||f.size<0||f.size>512L*1024*1024||!Digest(f.sha256))throw new InvalidDataException("Invalid file inventory.");total=checked(total+f.size);if(total>3L*1024*1024*1024)throw new InvalidDataException("Package expands beyond the limit.");var first=f.path.Split('/')[0];if(new[]{"Data","Recordings","Config","Presets","Workspace","Applications"}.Contains(first,StringComparer.OrdinalIgnoreCase))throw new InvalidDataException("Package contains user data.");}
   foreach(var required in new[]{"LoD Meter.exe","LoD Meter Updater.exe","LoD Meter Launcher.exe","runtime/node.exe","app/capture.mjs","build-info.json"})if(!paths.Contains(required))throw new InvalidDataException("Package is missing required application files.");
   if(paths.Contains("update.json")||paths.Contains("update.sig"))throw new InvalidDataException("Reserved metadata path.");return m;
  }
  static bool Digest(string s){return Regex.IsMatch(s??"","^[0-9a-f]{64}$");}
  public InstallState ReadState() {
   return ValidateState(SafeFiles.Json.Deserialize<InstallState>(File.ReadAllText(At("state.json"))));
  }
  InstallState ValidateState(InstallState s) {
   if(s==null||s.schema!=1)throw new InvalidDataException("Unknown installation state.");
   new ReleaseVersion(s.active);new ReleaseVersion(s.highest);if(s.previous!=null)new ReleaseVersion(s.previous);if(s.channel!="stable"&&s.channel!="beta")throw new InvalidDataException("Invalid channel.");
   var data=Path.GetFullPath(s.dataDirectory);SafeFiles.NoLinks(data);var parent=Directory.GetParent(Root).FullName.TrimEnd('\\')+"\\";if(!data.StartsWith(parent,StringComparison.OrdinalIgnoreCase)||data.TrimEnd('\\').Equals(Root.TrimEnd('\\'),StringComparison.OrdinalIgnoreCase)||data.StartsWith(Root.TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Data must be separate from managed versions and remain under the meter directory.");return s;
  }
  public void WriteState(InstallState state){SafeFiles.Atomic(At("state.json"),SafeFiles.Json.Serialize(state));}
  public Manifest VerifyVersion(string version) {new ReleaseVersion(version);var dir=At("versions/"+version);var m=Authenticate(File.ReadAllBytes(Path.Combine(dir,"update.json")),File.ReadAllBytes(Path.Combine(dir,"update.sig")));if(m.version!=version)throw new InvalidDataException("Version metadata mismatch.");foreach(var f in m.files){var p=SafeFiles.Child(dir,f.path);if(!File.Exists(p)||new FileInfo(p).Length!=f.size||SafeFiles.HashFile(p)!=f.sha256)throw new InvalidDataException("Installed file integrity check failed.");}return m;}
  public void Recover() { try{var s=ReadState();VerifyVersion(s.active);return;}catch{}var backup=At("state.json.bak");if(!File.Exists(backup))throw new InvalidDataException("Installation needs manual recovery; no verified state backup.");var old=File.ReadAllText(backup);var tmp=At("recovery-state.json");SafeFiles.Atomic(tmp,old); // validate without replacing the active pointer first
   var candidate=ValidateState(SafeFiles.Json.Deserialize<InstallState>(old));VerifyVersion(candidate.active);SafeFiles.Atomic(At("state.json"),old);SafeFiles.Atomic(backup,old);ReadState(); }
  public void Install(string zip,byte[] bytes,byte[] sig,Action idle,Action<string> health,Action<string> checkpoint,string bootstrapData=null) {
   var m=Authenticate(bytes,sig);idle();InstallState state=null;if(File.Exists(At("state.json"))){state=ReadState();if(new ReleaseVersion(m.version).CompareTo(new ReleaseVersion(state.highest))<=0)throw new InvalidOperationException("Update is not newer than the highest installed version.");if(m.channel!=state.channel)throw new InvalidDataException("Update channel changed; check again.");}
   if(state==null){if(bootstrapData==null)throw new InvalidOperationException("Initial installation requires explicit data configuration.");ValidateState(new InstallState{active=m.version,highest=m.version,dataDirectory=bootstrapData,channel=m.channel});}
   if(new FileInfo(zip).Length!=m.size||SafeFiles.HashFile(zip)!=m.sha256)throw new InvalidDataException("Package hash or size mismatch.");
   var stage=At("staging/"+Guid.NewGuid().ToString("N"));Directory.CreateDirectory(stage);var expected=m.files.ToDictionary(f=>f.path,StringComparer.OrdinalIgnoreCase);var seen=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
   using(var a=ZipFile.OpenRead(zip))foreach(var e in a.Entries){if(e.FullName.EndsWith("/")){SafeFiles.Child(stage,e.FullName.TrimEnd('/'));continue;}Entry f;if(!expected.TryGetValue(e.FullName,out f)||!seen.Add(e.FullName)||e.FullName!=f.path||e.Length!=f.size||((e.ExternalAttributes>>16)&0xf000)==0xa000||(e.ExternalAttributes&0x400)!=0)throw new InvalidDataException("Archive disagrees with signed inventory.");var p=SafeFiles.Child(stage,e.FullName);Directory.CreateDirectory(Path.GetDirectoryName(p));using(var input=e.Open())using(var output=new FileStream(p,FileMode.CreateNew)){var buffer=new byte[65536];long n=0;int k;while((k=input.Read(buffer,0,buffer.Length))>0){n+=k;if(n>f.size)throw new InvalidDataException("Expanded file too large.");output.Write(buffer,0,k);}output.Flush(true);if(n!=f.size)throw new InvalidDataException("Interrupted package extraction.");}if(SafeFiles.HashFile(p)!=f.sha256)throw new InvalidDataException("Extracted file hash mismatch.");}
   if(seen.Count!=m.files.Length)throw new InvalidDataException("Missing archive entries.");File.WriteAllBytes(Path.Combine(stage,"update.json"),bytes);File.WriteAllBytes(Path.Combine(stage,"update.sig"),sig);checkpoint("extracted");idle();health(stage);checkpoint("healthy");
   Directory.CreateDirectory(At("versions"));var final=At("versions/"+m.version);if(Directory.Exists(final)){VerifyVersion(m.version);if(!File.ReadAllBytes(Path.Combine(final,"update.json")).SequenceEqual(bytes))throw new InvalidDataException("Immutable version collision; existing version retained.");}else Directory.Move(stage,final);checkpoint("version-ready");idle();
   if(state==null){if(bootstrapData==null)throw new InvalidOperationException("Use the explicit first-install procedure.");state=new InstallState{active=m.version,highest=m.version,dataDirectory=Path.GetFullPath(bootstrapData),channel=m.channel};}else{state.previous=state.active;state.active=m.version;state.highest=m.version;}WriteState(state);ReadState();checkpoint("activated");
  }
  public void Rollback(Action idle){idle();var s=ReadState();if(s.previous==null)throw new InvalidOperationException("No previous version.");VerifyVersion(s.previous);var old=s.active;s.active=s.previous;s.previous=old;WriteState(s);}
 }
}
