using System;
using System.Collections;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly:System.Reflection.AssemblyTitle("LoD Meter")]
[assembly:System.Reflection.AssemblyVersion("0.3.0.0")]

namespace LoDMeter {
 static class Program {
  [STAThread] static void Main() { Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false); Application.Run(new MeterWindow()); }
 }
 public class MeterWindow : Form {
  readonly string root;
  readonly string dataRoot;
  readonly SemaphoreSlim serviceGate=new SemaphoreSlim(1,1);
  readonly HttpClient http=new HttpClient(new HttpClientHandler { AllowAutoRedirect=false,UseProxy=false }) { Timeout=TimeSpan.FromSeconds(3) };
  readonly JavaScriptSerializer json=new JavaScriptSerializer { MaxJsonLength=32*1024*1024,RecursionLimit=256 };
  readonly System.Windows.Forms.Timer timer=new System.Windows.Forms.Timer { Interval=1000 };
  readonly Color bg=Color.FromArgb(19,17,25), panel=Color.FromArgb(31,27,41), accent=Color.FromArgb(166,128,230), text=Color.FromArgb(233,231,242), muted=Color.FromArgb(161,155,177);
  Label connection,summary,footer,processLabel;
  Button startButton,stopButton;
  DataGridView killsGrid,damageGrid,procGrid;
  TextBox details,recovery,historyDetails;
  ComboBox historyChoice;
  CheckBox showChecks;
  Dictionary<string,string> names=new Dictionary<string,string>();
  Dictionary<string,object> state=new Dictionary<string,object>();
  List<Dictionary<string,object>> battles=new List<Dictionary<string,object>>();
  Process captureProcess,serverProcess;
  bool polling=false,allowClose=false,closing=false,startingCapture=false;
  string lastCaptureError="";
  string captureToken;
  const string baseUrl="http://127.0.0.1:8765";

  public MeterWindow() {
   var location=AppDomain.CurrentDomain.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
   root=File.Exists(Path.Combine(location,"server.mjs"))?location:Directory.GetParent(location).FullName;
   dataRoot=Path.GetFullPath(Environment.GetEnvironmentVariable("LOD_METER_DATA_DIR")??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"LoD-Meter"));
   Directory.CreateDirectory(dataRoot);
   Text="LoD Meter"; BackColor=bg; ForeColor=text; Font=new Font("Segoe UI",10); MinimumSize=new Size(850,600); Size=new Size(1160,810); StartPosition=FormStartPosition.CenterScreen;
   try { var raw=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Path.Combine(root,"unit-names.json")));foreach(var kv in raw)names[kv.Key]=Convert.ToString(kv.Value); } catch {}
   var shell=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=1,RowCount=4,Padding=new Padding(18) };shell.RowStyles.Add(new RowStyle(SizeType.Absolute,90));shell.RowStyles.Add(new RowStyle(SizeType.Absolute,68));shell.RowStyles.Add(new RowStyle(SizeType.Percent,100));shell.RowStyles.Add(new RowStyle(SizeType.Absolute,66));Controls.Add(shell);
   var heading=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=2 };heading.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));heading.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,290));
   var brand=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.TopDown,WrapContents=false };brand.Controls.Add(new Label { Text="LoD Meter",Font=new Font("Segoe UI Semibold",24),AutoSize=true,ForeColor=text });connection=new Label { Text="Connecting to capture…",AutoSize=true,ForeColor=muted };brand.Controls.Add(connection);heading.Controls.Add(brand,0,0);
   var controls=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.RightToLeft,Padding=new Padding(0,16,0,0) };startButton=Button("Start capture");stopButton=Button("Stop capture");startButton.Click+=async (s,e)=>await StartCapture();stopButton.Click+=async (s,e)=>await StopCapture();controls.Controls.Add(stopButton);controls.Controls.Add(startButton);heading.Controls.Add(controls,1,0);shell.Controls.Add(heading,0,0);
   summary=new Label { Dock=DockStyle.Fill,BackColor=panel,ForeColor=text,Padding=new Padding(14),Font=new Font("Segoe UI Semibold",12),Text="Waiting for combat data…" };shell.Controls.Add(summary,0,1);
   var tabs=new TabControl { Dock=DockStyle.Fill,Padding=new Point(16,8) };shell.Controls.Add(tabs,0,2);
   killsGrid=Grid(new []{"Unit","Kills","Session %","Last 15 min %","Last 15 min kills","Kills/min"});AddTab(tabs,"Kills",killsGrid);
   var damagePanel=new SplitContainer { Dock=DockStyle.Fill,Size=new Size(900,450),Orientation=Orientation.Horizontal,SplitterDistance=280,BackColor=bg };damageGrid=Grid(new []{"Unit","Damage","DPS","Hits","Crit %"});details=Box();damagePanel.Panel1.Controls.Add(damageGrid);damagePanel.Panel2.Controls.Add(details);damageGrid.SelectionChanged+=(s,e)=>RenderDamageDetails();AddTab(tabs,"Damage",damagePanel);
   var procPanel=new TableLayoutPanel { Dock=DockStyle.Fill,RowCount=2,ColumnCount=1 };procPanel.RowStyles.Add(new RowStyle(SizeType.Absolute,38));procPanel.RowStyles.Add(new RowStyle(SizeType.Percent,100));showChecks=new CheckBox { Text="Include checks with no observed damage-producing call",AutoSize=true,ForeColor=muted,Dock=DockStyle.Fill };showChecks.CheckedChanged+=(s,e)=>RenderProcs();procGrid=Grid(new []{"Unit","Effect","Runtime checks / calls","Observed damage-producing calls"});procPanel.Controls.Add(showChecks,0,0);procPanel.Controls.Add(procGrid,0,1);AddTab(tabs,"Procs",procPanel);
   recovery=Box();AddTab(tabs,"Castle recovery",recovery);
   var historyPanel=new TableLayoutPanel { Dock=DockStyle.Fill,RowCount=2,ColumnCount=1 };historyPanel.RowStyles.Add(new RowStyle(SizeType.Absolute,40));historyPanel.RowStyles.Add(new RowStyle(SizeType.Percent,100));historyChoice=new ComboBox { Dock=DockStyle.Fill,DropDownStyle=ComboBoxStyle.DropDownList,BackColor=panel,ForeColor=text };historyDetails=Box();historyChoice.SelectedIndexChanged+=(s,e)=>RenderHistory();historyPanel.Controls.Add(historyChoice,0,0);historyPanel.Controls.Add(historyDetails,0,1);AddTab(tabs,"Saved reports",historyPanel);
   var bottom=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.TopDown,WrapContents=false };footer=new Label { AutoSize=true,ForeColor=muted,Text="Experimental capture · lethal-attacker credit does not prove Kill Gold ownership." };processLabel=new Label { AutoSize=true,ForeColor=muted,Text="Capture is independent of the game save and targeting settings." };bottom.Controls.Add(footer);bottom.Controls.Add(processLabel);shell.Controls.Add(bottom,0,3);
   timer.Tick+=async(s,e)=>await Poll();Shown+=async(s,e)=>{timer.Start();try{await EnsureService();}catch{lastCaptureError=CaptureAuthentication.RecoveryMessage;}await Poll();LoadHistory();};FormClosing+=Closing;
  }
  Button Button(string title) { return new Button { Text=title,AutoSize=false,Width=130,Height=35,FlatStyle=FlatStyle.Flat,BackColor=panel,ForeColor=text,Margin=new Padding(5) }; }
  TextBox Box() { return new TextBox { Dock=DockStyle.Fill,Multiline=true,ReadOnly=true,ScrollBars=ScrollBars.Vertical,BackColor=panel,ForeColor=text,BorderStyle=BorderStyle.None,Font=new Font("Consolas",10) }; }
  void AddTab(TabControl tabs,string title,Control child) { var page=new TabPage(title) { BackColor=bg,ForeColor=text,Padding=new Padding(10) };child.Dock=DockStyle.Fill;page.Controls.Add(child);tabs.TabPages.Add(page); }
  DataGridView Grid(string[] columns) { var g=new DataGridView { Dock=DockStyle.Fill,ReadOnly=true,AllowUserToAddRows=false,AllowUserToDeleteRows=false,AllowUserToResizeRows=false,AutoSizeColumnsMode=DataGridViewAutoSizeColumnsMode.Fill,BackgroundColor=panel,BorderStyle=BorderStyle.None,RowHeadersVisible=false,SelectionMode=DataGridViewSelectionMode.FullRowSelect,MultiSelect=false,EnableHeadersVisualStyles=false };g.DefaultCellStyle.BackColor=panel;g.DefaultCellStyle.ForeColor=text;g.DefaultCellStyle.SelectionBackColor=Color.FromArgb(74,52,105);g.DefaultCellStyle.SelectionForeColor=Color.White;g.DefaultCellStyle.Padding=new Padding(5);g.ColumnHeadersDefaultCellStyle.BackColor=Color.FromArgb(55,41,74);g.ColumnHeadersDefaultCellStyle.ForeColor=Color.White;g.ColumnHeadersHeight=40;g.RowTemplate.Height=34;g.GridColor=Color.FromArgb(53,45,66);foreach(var c in columns)g.Columns.Add(c,c);typeof(DataGridView).GetProperty("DoubleBuffered",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic).SetValue(g,true,null);return g; }
  static Dictionary<string,object> Dict(object o) { return o as Dictionary<string,object> ?? new Dictionary<string,object>(); }
  static object Get(Dictionary<string,object> d,string k) { object o;return d.TryGetValue(k,out o)?o:null; }
  static string Str(object o) { return o==null?"":Convert.ToString(o,CultureInfo.InvariantCulture); }
  static double Num(object o) { if(o==null)return 0;try{return Convert.ToDouble(o,CultureInfo.InvariantCulture);}catch{return 0;} }
  static bool Yes(object o) { return o is bool && (bool)o; }
  static List<Dictionary<string,object>> Rows(object o) { var seq=o as IEnumerable;if(seq==null||o is string)return new List<Dictionary<string,object>>();var rows=new List<Dictionary<string,object>>();foreach(var x in seq)rows.Add(Dict(x));return rows; }
  static string F(object o) { return o==null?"—":Num(o).ToString("N0",CultureInfo.CurrentCulture); }
  static string Compact(object o) { if(o==null)return "—";var n=Num(o);if(Math.Abs(n)>=1e12)return(n/1e12).ToString("0.00")+"T";if(Math.Abs(n)>=1e9)return(n/1e9).ToString("0.00")+"B";if(Math.Abs(n)>=1e6)return(n/1e6).ToString("0.00")+"M";if(Math.Abs(n)>=1e3)return(n/1e3).ToString("0.0")+"K";return n.ToString("0.0"); }
  static string Pct(object o) { return o==null?"—":(Num(o)*100).ToString("0.0")+"%"; }
  string Name(object id) { var key=Str(id);string name;return key=="unattributed"?"No hero credited":names.TryGetValue(key,out name)?name:key; }
  bool Cap(string metric) { var arr=Get(state,"capabilities") as IEnumerable;if(arr==null)return false;foreach(var x in arr)if(Str(x)==metric)return true;return false; }
  async Task Poll() { if(polling||closing)return;polling=true;try { var raw=await http.GetStringAsync(baseUrl+"/api/state");state=json.Deserialize<Dictionary<string,object>>(raw);Render(); } catch { connection.Text="Local capture service not connected";connection.ForeColor=Color.FromArgb(240,184,117);summary.Text="Start capture to launch the local service and collector.";startButton.Enabled=!startingCapture;stopButton.Enabled=captureProcess!=null&&!captureProcess.HasExited; } finally { polling=false; } }
  void Render() {
   var connected=Yes(Get(state,"connected"))&&Cap("capture");connection.Text=connected?"LIVE · receiving combat events":"Capture disconnected · showing last session";connection.ForeColor=connected?Color.FromArgb(104,220,176):muted;
   var seconds=Num(Get(state,"duration"));summary.Text="Kills  "+F(Get(state,"totalKills"))+"     /min  "+F(Get(state,"killsPerMinute"))+"     DPS  "+Compact(Get(state,"dps"))+"     Uncredited  "+F(Get(state,"unattributedKills"))+"     Time  "+TimeSpan.FromSeconds(seconds).ToString(@"hh\:mm\:ss");
   var owned=captureProcess!=null&&!captureProcess.HasExited;startButton.Enabled=!startingCapture&&!connected&&!owned;stopButton.Enabled=owned;processLabel.Text=owned?"Capture is managed by this app. Closing the app stops its collector.":connected?"Using an existing capture. Its PowerShell window must remain open.":lastCaptureError.Length>0?lastCaptureError:"Ready. Start capture launches the collector without a console window.";
   var units=Rows(Get(state,"units"));var selected=damageGrid.SelectedRows.Count>0?Str(damageGrid.SelectedRows[0].Tag):null;killsGrid.Rows.Clear();damageGrid.Rows.Clear();
   foreach(var u in units.Where(x=>Str(Get(x,"id"))!="unattributed").OrderByDescending(x=>Num(Get(x,"kills")))) { var id=Get(u,"id");if(Get(u,"kills")!=null){int ix=killsGrid.Rows.Add(Name(id),F(Get(u,"kills")),Pct(Get(u,"sessionKillShare")),Pct(Get(u,"last15MinutesKillShare")),F(Get(u,"last15MinutesKills")),seconds>0?(Num(Get(u,"kills"))*60/seconds).ToString("0.0"):"—");killsGrid.Rows[ix].Tag=Str(id);} }
   if(Get(state,"unattributedKills")!=null) {var total=Num(Get(state,"totalKills"));var recent=Num(Get(state,"last15MinutesKills"));killsGrid.Rows.Add("No hero credited",F(Get(state,"unattributedKills")),total>0?Pct(Num(Get(state,"unattributedKills"))/total):"—",recent>0?Pct(Num(Get(state,"last15MinutesUnattributedKills"))/recent):"—",F(Get(state,"last15MinutesUnattributedKills")),"—");}
   foreach(var u in units.OrderByDescending(x=>Num(Get(x,"damage")))) {int ix=damageGrid.Rows.Add(Name(Get(u,"id")),Compact(Get(u,"damage")),Compact(Get(u,"dps")),F(Get(u,"hits")),Pct(Get(u,"critRate")));damageGrid.Rows[ix].Tag=Str(Get(u,"id"));if(selected==Str(Get(u,"id")))damageGrid.Rows[ix].Selected=true;}
   RenderDamageDetails();RenderProcs();recovery.Text="Shared Castle recovery\r\n\r\n"+(Cap("hp_recovery")?"Actual HP restored: "+F(Get(state,"hpRestored")):"HP restoration: not captured yet")+"\r\n"+(Cap("mp_recovery")?"Actual Mana restored: "+F(Get(state,"mpRestored")):"Mana restoration: not captured yet")+"\r\n\r\nMissing measurements are unavailable, not zero.\r\nAll deployed units share Castle HP and Mana.";
   footer.Text="Experimental · unverified Kill Gold ownership · dropped events: "+F(Get(state,"lostEvents"))+" · delayed procs and criticals are incomplete.";
  }
  void RenderDamageDetails() { if(details==null||damageGrid.SelectedRows.Count==0)return;var id=Str(damageGrid.SelectedRows[0].Tag);var u=Rows(Get(state,"units")).FirstOrDefault(x=>Str(Get(x,"id"))==id);if(u==null)return;var lines=new List<string>();lines.Add(Name(id)+" · "+id);lines.Add("");lines.Add("Damage by source");foreach(var kv in Dict(Get(u,"bySource")))lines.Add("  "+(kv.Key=="武器技能"?"Weapon skill":kv.Key)+": "+F(kv.Value));lines.Add("");lines.Add("Damage by element");foreach(var kv in Dict(Get(u,"byElement")))lines.Add("  "+kv.Key+": "+F(kv.Value));details.Lines=lines.ToArray(); }
  void RenderProcs() { if(procGrid==null)return;procGrid.Rows.Clear();foreach(var p in Rows(Get(state,"procs")).Where(x=>showChecks.Checked||Num(Get(x,"activations"))>0).OrderByDescending(x=>Num(Get(x,"activations"))))procGrid.Rows.Add(Name(Get(p,"ownerId")),Str(Get(p,"proc")),F(Get(p,"attempts")),F(Get(p,"activations"))); }
  void LoadHistory() { try {var d=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(File.Exists(Path.Combine(dataRoot,"saved-history.json"))?Path.Combine(dataRoot,"saved-history.json"):Path.Combine(root,"saved-history.json")));battles=Rows(Get(d,"battles"));for(int i=0;i<battles.Count;i++)historyChoice.Items.Add(Str(Get(battles[i],"displayTitle"))+" · saved report "+(i+1));if(battles.Count>0)historyChoice.SelectedIndex=0;} catch {historyDetails.Text="No imported battle reports available.";} }
  void RenderHistory() { int i=historyChoice.SelectedIndex;if(i<0||i>=battles.Count)return;var b=battles[i];var lines=new List<string>();lines.Add(Str(Get(b,"displayTitle"))+" — saved report, not live capture");lines.Add("No kill or proc counts are inferred from this report.");lines.Add("");foreach(var h in Rows(Get(b,"heroes")))lines.Add(Name(Get(h,"heroId"))+"   Damage "+Compact(Get(h,"totalDamage"))+"   DPS "+Compact(Get(h,"dps")));lines.Add("");lines.Add("Shared Castle report:");lines.Add(json.Serialize(Get(b,"castle")));historyDetails.Lines=lines.ToArray(); }
  string FindNode() { var bundled=Path.Combine(root,"runtime","node.exe");if(File.Exists(bundled))return bundled;var direct=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"nodejs","node.exe");if(File.Exists(direct))return direct;foreach(var part in (Environment.GetEnvironmentVariable("PATH")??"").Split(Path.PathSeparator)){try{var p=Path.Combine(part.Trim(),"node.exe");if(File.Exists(p))return p;}catch{}}throw new FileNotFoundException("Node.js was not found."); }
  Process Spawn(string file,bool logOutput) { var psi=new ProcessStartInfo { FileName=FindNode(),Arguments="\""+Path.Combine(root,file)+"\"",WorkingDirectory=dataRoot,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,RedirectStandardOutput=true,RedirectStandardError=true };psi.EnvironmentVariables["LOD_METER_DATA_DIR"]=dataRoot;if(captureToken!=null)psi.EnvironmentVariables["LOD_METER_TOKEN"]=captureToken;var p=new Process { StartInfo=psi,EnableRaisingEvents=true };DataReceivedEventHandler logger=(s,e)=>{if(e.Data==null)return;var line=captureToken==null?e.Data:e.Data.Replace(captureToken,"[redacted]");try{File.AppendAllText(Path.Combine(dataRoot,"desktop-capture.log"),DateTime.Now.ToString("s")+" "+line+Environment.NewLine);}catch{}if(line.IndexOf("Error",StringComparison.OrdinalIgnoreCase)>=0)lastCaptureError=line;};p.OutputDataReceived+=logger;p.ErrorDataReceived+=logger;p.Start();p.BeginOutputReadLine();p.BeginErrorReadLine();return p; }
  async Task EnsureService() {
   await serviceGate.WaitAsync();
   try {
    if(closing)return;
    bool existing=true;
    try {
     using(var response=await http.GetAsync(baseUrl+"/api/state")) {
      if(!response.IsSuccessStatusCode)throw new InvalidOperationException("A local service is already listening but is not ready. It was not stopped or replaced.");
     }
    } catch(HttpRequestException ex) {
     if(!CaptureAuthentication.IsConnectionRefused(ex))throw new InvalidOperationException("Local service probe failed. Check the listener; no existing service was replaced.");
     existing=false;
    }
    if(!existing) {
     var secret=new byte[32];using(var rng=RandomNumberGenerator.Create())rng.GetBytes(secret);
     captureToken=BitConverter.ToString(secret).Replace("-","").ToLowerInvariant();
     serverProcess=Spawn("server.mjs",true);
     if(serverProcess.HasExited)throw new InvalidOperationException("The owned server could not start. Check the local listener before retrying.");
    }
    var owned=serverProcess!=null&&!serverProcess.HasExited;
    var configPath=Path.Combine(dataRoot,"capture-config.json");
    if(!File.Exists(configPath))configPath=Path.Combine(root,"capture-config.json");
    var environmentToken=Environment.GetEnvironmentVariable("LOD_METER_TOKEN");
    var configText=!owned&&environmentToken==null&&File.Exists(configPath)?File.ReadAllText(configPath):null;
    captureToken=CaptureAuthentication.ResolveToken(owned?captureToken:null,environmentToken,configText,baseUrl);
    // Bounded authenticated readiness, rather than assuming a fixed startup delay.
    for(int attempt=0;;attempt++) {
     try{await CaptureAuthentication.VerifyAsync(http,baseUrl,captureToken);break;}
     catch(HttpRequestException){if(!owned||attempt>=39||serverProcess.HasExited)throw;}
     await Task.Delay(100);
    }
   } finally {serviceGate.Release();}
  }
  async Task StartCapture() {
   if(startingCapture||closing)return;
   startingCapture=true;startButton.Enabled=false;
   try {
    await EnsureService();
    if(closing)return;
    // Authenticate before starting a collector or touching its stop control.
    if(File.Exists(Path.Combine(dataRoot,"capture-stop.request")))File.Delete(Path.Combine(dataRoot,"capture-stop.request"));
    captureProcess=Spawn("capture.mjs",true);processLabel.Text="Starting capture…";await Task.Delay(800);await Poll();
   } catch(Exception) {
    lastCaptureError=CaptureAuthentication.RecoveryMessage;
    processLabel.Text=lastCaptureError;
    MessageBox.Show(this,lastCaptureError,"Could not start capture",MessageBoxButtons.OK,MessageBoxIcon.Error);
    startButton.Enabled=true;
   } finally {startingCapture=false;}
  }
  async Task StopCapture() { if(captureProcess==null)return;stopButton.Enabled=false;try {if(!captureProcess.HasExited){File.WriteAllText(Path.Combine(dataRoot,"capture-stop.request"),"stop");for(int i=0;i<25&&!captureProcess.HasExited;i++)await Task.Delay(200);if(!captureProcess.HasExited)captureProcess.Kill();}captureProcess.Dispose();captureProcess=null;}catch{}await Poll(); }
  async void Closing(object sender,FormClosingEventArgs e) { if(allowClose)return;e.Cancel=true;if(closing)return;closing=true;timer.Stop();await StopCapture();await serviceGate.WaitAsync();serviceGate.Release();try{if(serverProcess!=null&&!serverProcess.HasExited)serverProcess.Kill();}catch{}http.Dispose();allowClose=true;Close(); }
 }
 public static class CaptureAuthentication {
  public const string RecoveryMessage="Capture was not started because the local service could not be authenticated or reached. Supply its matching LOD_METER_TOKEN or capture-config.json, or stop that service yourself before retrying. No existing service was stopped or replaced.";
  public static bool IsConnectionRefused(Exception error) {
   for(var e=error;e!=null;e=e.InnerException) {
    var socket=e as System.Net.Sockets.SocketException;
    if(socket!=null&&socket.SocketErrorCode==System.Net.Sockets.SocketError.ConnectionRefused)return true;
   }
   return false;
  }
  public static string ResolveToken(string ownedToken,string environmentToken,string configText,string baseUrl) {
   string token=ownedToken??environmentToken;
   if(token==null&&configText!=null) {
    try {
     var config=new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(configText);
     object url,value;
     if(!config.TryGetValue("url",out url)||!(url is string)||((string)url).TrimEnd('/')!=baseUrl||!config.TryGetValue("token",out value)||!(value is string))throw new InvalidOperationException();
     token=(string)value;
    } catch {throw new InvalidOperationException(RecoveryMessage);}
   }
   if(String.IsNullOrWhiteSpace(token)||token.IndexOfAny(new[]{'\r','\n'})>=0)throw new InvalidOperationException(RecoveryMessage);
   return token;
  }
  public static async Task VerifyAsync(HttpClient client,string baseUrl,string token) {
   if(String.IsNullOrWhiteSpace(token))throw new InvalidOperationException(RecoveryMessage);
   using(var request=new HttpRequestMessage(HttpMethod.Get,baseUrl+"/api/auth")) {
    request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",token);
    using(var response=await client.SendAsync(request)) {
     if(!response.IsSuccessStatusCode)throw new InvalidOperationException(RecoveryMessage);
     var identity=new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(await response.Content.ReadAsStringAsync());
     object service,authenticated;
     if(!identity.TryGetValue("service",out service)||!Object.Equals(service,"lod-meter")||!identity.TryGetValue("authenticated",out authenticated)||!Object.Equals(authenticated,true))throw new InvalidOperationException(RecoveryMessage);
    }
   }
  }
 }

}
