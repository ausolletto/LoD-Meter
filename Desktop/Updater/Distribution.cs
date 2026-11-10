using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Management;
using System.Net;
using System.Net.Http;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace LoDMeter.Update {
 public static class Credentials {
  const string Target="LoD-Meter:ausolletto/LoD-Meter:releases";
  [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] struct Credential {public uint Flags,Type;public string TargetName,Comment;public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;public uint Size;public IntPtr Blob;public uint Persist,AttributeCount;public IntPtr Attributes;public string Alias,User;}
  [DllImport("advapi32",EntryPoint="CredReadW",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool Read(string target,uint type,uint flags,out IntPtr p);
  [DllImport("advapi32",EntryPoint="CredWriteW",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool Write(ref Credential c,uint flags);
  [DllImport("advapi32")] static extern void CredFree(IntPtr p);
  [DllImport("advapi32",EntryPoint="CredDeleteW",CharSet=CharSet.Unicode)] static extern bool Delete(string target,uint type,uint flags);
  public static string Load(){IntPtr p;if(!Read(Target,1,0,out p))throw new InvalidOperationException("Connect GitHub in Updates first.");try{var c=(Credential)Marshal.PtrToStructure(p,typeof(Credential));return Marshal.PtrToStringUni(c.Blob,(int)c.Size/2);}finally{CredFree(p);}}
  public static void Save(string token){if(String.IsNullOrWhiteSpace(token)||token.Length>2000||token.Any(Char.IsWhiteSpace))throw new ArgumentException("Invalid access token.");var p=Marshal.StringToCoTaskMemUni(token);try{var c=new Credential{Type=1,TargetName=Target,Size=(uint)Encoding.Unicode.GetByteCount(token),Blob=p,Persist=2,User="GitHub release reader"};if(!Write(ref c,0))throw new InvalidOperationException("Windows Credential Manager could not save the credential.");}finally{Marshal.ZeroFreeCoTaskMemUnicode(p);}}
  public static void Forget(){Delete(Target,1,0);}
 }
 public sealed class ReleaseAsset {public string name;public long id,size;}
 public sealed class Release {public string tag_name;public bool draft,prerelease;public ReleaseAsset[] assets;}
 public sealed class Offer {public Manifest Manifest;public byte[] Bytes,Signature;public long PackageAsset;}
 public sealed class GitHubDistribution {
  const string Api="https://api.github.com/repos/ausolletto/LoD-Meter/";
  readonly Func<HttpMessageHandler> handlers;readonly Func<string> credential;
  public GitHubDistribution():this(()=>new HttpClientHandler{AllowAutoRedirect=false},Credentials.Load){}
  internal GitHubDistribution(Func<HttpMessageHandler> factory,Func<string> token){handlers=factory;credential=token;}
  static bool Allowed(Uri u){return u.Scheme=="https"&&u.Port==443&&(u.Host=="api.github.com"||u.Host=="release-assets.githubusercontent.com"||u.Host=="objects.githubusercontent.com");}
  public static async Task CopyBounded(Stream input,Stream output,long expected,CancellationToken ct) {long count=0;var b=new byte[65536];int n;while((n=await input.ReadAsync(b,0,b.Length,ct))>0){count+=n;if(count>expected)throw new InvalidDataException("Download exceeded signed size.");await output.WriteAsync(b,0,n,ct);}if(count!=expected)throw new EndOfStreamException("Download interrupted; retry from the beginning.");}
  async Task Fetch(string relative,string output,long limit,long? exact,CancellationToken ct,bool asset) {
   ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;var uri=new Uri(Api+relative);string token=credential();
   using(var h=handlers())using(var client=new HttpClient(h){Timeout=TimeSpan.FromMinutes(15)})for(int hop=0;hop<6;hop++){
    if(hop>0&&uri.Host=="api.github.com")throw new InvalidDataException("API redirects cannot receive credentials.");if(!Allowed(uri))throw new InvalidDataException("Untrusted download destination.");using(var req=new HttpRequestMessage(HttpMethod.Get,uri)){
     req.Headers.UserAgent.ParseAdd("LoD-Meter-Updater/1");req.Headers.Accept.ParseAdd(asset?"application/octet-stream":"application/vnd.github+json");req.Headers.Add("X-GitHub-Api-Version","2022-11-28");
     // Credentials are sent only to the fixed repository API origin, never CDN redirects.
     if(uri.Host=="api.github.com")req.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",token);
     using(var res=await client.SendAsync(req,HttpCompletionOption.ResponseHeadersRead,ct)){
      if((int)res.StatusCode>=300&&(int)res.StatusCode<400){if(!asset||res.Headers.Location==null)throw new InvalidDataException("Unexpected metadata redirect.");uri=res.Headers.Location.IsAbsoluteUri?res.Headers.Location:new Uri(uri,res.Headers.Location);continue;}
      if(!res.IsSuccessStatusCode)throw new IOException("GitHub release request failed (HTTP "+(int)res.StatusCode+"). Check repository access and token expiry.");
      if(res.Content.Headers.ContentLength>limit)throw new InvalidDataException("Download too large.");using(var input=await res.Content.ReadAsStreamAsync())using(var file=new FileStream(output,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
       if(exact.HasValue)await CopyBounded(input,file,exact.Value,ct);else{var b=new byte[65536];long total=0;int n;while((n=await input.ReadAsync(b,0,b.Length,ct))>0){total+=n;if(total>limit)throw new InvalidDataException("Metadata too large.");await file.WriteAsync(b,0,n,ct);}}file.Flush(true);
      }return;
     }
    }
   }throw new IOException("Too many asset redirects.");
  }
  async Task<byte[]> Small(string path,string cache,long max,CancellationToken ct,bool asset){var p=Path.Combine(cache,Guid.NewGuid().ToString("N")+".part");try{await Fetch(path,p,max,null,ct,asset);return File.ReadAllBytes(p);}finally{if(File.Exists(p))File.Delete(p);}}
  public async Task<Offer> Check(Store store,InstallState state,CancellationToken ct){
   var cache=store.At("cache");Directory.CreateDirectory(cache);var releases=new List<Release>();
   for(int page=1;page<=10;page++){var bytes=await Small("releases?per_page=100&page="+page,cache,8*1024*1024,ct,false);var batch=SafeFiles.Json.Deserialize<Release[]>(Encoding.UTF8.GetString(bytes));releases.AddRange(batch);if(batch.Length<100)break;if(page==10)throw new IOException("Release history exceeds discovery limit.");}
   var candidates=new List<Release>();foreach(var r in releases.Where(r=>!r.draft&&r.prerelease==(state.channel=="beta"))){try{var v=new ReleaseVersion((r.tag_name??"").TrimStart('v'));if(r.tag_name=="v"+v.Text&&v.CompareTo(new ReleaseVersion(state.highest))>0)candidates.Add(r);}catch(FormatException){}catch(InvalidDataException){}}
   foreach(var r in candidates.OrderByDescending(r=>new ReleaseVersion(r.tag_name.Substring(1)))){
    var manifest=r.assets.SingleOrDefault(a=>a.name=="update.json");var signature=r.assets.SingleOrDefault(a=>a.name=="update.sig");var package=r.assets.SingleOrDefault(a=>a.name=="payload.zip");if(manifest==null||signature==null||package==null)continue;
    var bytes=await Small("releases/assets/"+manifest.id,cache,16*1024*1024,ct,true);var sig=await Small("releases/assets/"+signature.id,cache,1024,ct,true);var m=store.Authenticate(bytes,sig);if("v"+m.version!=r.tag_name||m.channel!=state.channel||m.size!=package.size)throw new InvalidDataException("Release and signed metadata disagree.");return new Offer{Manifest=m,Bytes=bytes,Signature=sig,PackageAsset=package.id};
   }return null;
  }
  public async Task<string> Download(Store store,Offer offer,CancellationToken ct){Directory.CreateDirectory(store.At("cache"));var name=Guid.NewGuid().ToString("N");var partial=store.At("cache/"+name+".part");var final=store.At("cache/"+name+".zip");try{await Fetch("releases/assets/"+offer.PackageAsset,partial,offer.Manifest.size,offer.Manifest.size,ct,true);if(SafeFiles.HashFile(partial)!=offer.Manifest.sha256)throw new InvalidDataException("Package checksum rejected.");File.Move(partial,final);File.WriteAllBytes(final+".json",offer.Bytes);File.WriteAllBytes(final+".sig",offer.Signature);return final;}finally{if(File.Exists(partial))File.Delete(partial);}}
 }
 public static class Activity {
  public static void EnsureIdle(int allowedMeterPid) {
   try{using(var search=new ManagementObjectSearcher("SELECT ProcessId,Name,CommandLine FROM Win32_Process"))using(var rows=search.Get())foreach(ManagementObject p in rows){var name=Convert.ToString(p["Name"]).ToLowerInvariant();int pid=Convert.ToInt32(p["ProcessId"]);if(pid==allowedMeterPid)continue;
    if(name=="legend of defenders.exe"||name.StartsWith("frida")||name=="lod meter.exe")throw new InvalidOperationException("Close the game, other meter windows and research observers before updating.");
    if(name=="node.exe"||name=="python.exe"||name=="pythonw.exe"||name=="powershell.exe"||name=="pwsh.exe") {var command=p["CommandLine"] as string;if(command==null)throw new InvalidOperationException("Cannot verify an observer process; update refused.");if(System.Text.RegularExpressions.Regex.IsMatch(command,@"(?i)(capture\.mjs|observe\.mjs|discover\.mjs|inspect-[a-z-]+\.mjs|run-(phase|research)|frida|phase5[12].*research)"))throw new InvalidOperationException("A capture or research observer is active.");}
   }}catch(System.Management.ManagementException){throw new InvalidOperationException("Windows process inspection failed. Update refused.");}catch(UnauthorizedAccessException){throw new InvalidOperationException("Cannot verify process activity. Update refused.");}
  }
 }
}
