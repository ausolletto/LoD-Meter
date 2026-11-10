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
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly:System.Reflection.AssemblyTitle("LoD Meter")]


namespace LoDMeter {
 static class Program {
  [STAThread] static void Main(string[] args) { if(args.Length==2&&args[0]=="--self-test"){Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);MeterWindow.RunPackageCheck(args[1]);return;}using(var updateMutex=new System.Threading.Mutex(false,@"Local\LoDMeter.ManagedUpdate")){bool ready;try{ready=updateMutex.WaitOne(TimeSpan.FromSeconds(3));}catch(System.Threading.AbandonedMutexException){ready=true;}if(!ready){MessageBox.Show("An update is in progress. Open the managed launcher after it finishes.","LoD Meter");return;}updateMutex.ReleaseMutex();}bool created;using(var instance=new System.Threading.Mutex(true,@"Local\LoDMeter.Desktop",out created)){if(!created){MessageBox.Show("LoD Meter is already open.","LoD Meter");return;}Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);try{var options=OfflineStartupOptions.Parse(args);Application.Run(new MeterWindow(options.DataDirectory,options.SaveFile,options.Recording));}catch(Exception ex){MessageBox.Show(ex.Message,"LoD Meter could not open",MessageBoxButtons.OK,MessageBoxIcon.Error);}} }
 }
 public partial class MeterWindow : Form {
  readonly string root;
  readonly HttpClient http=new HttpClient { Timeout=TimeSpan.FromSeconds(3) };
  readonly JavaScriptSerializer json=new JavaScriptSerializer { MaxJsonLength=32*1024*1024,RecursionLimit=256 };
  readonly System.Windows.Forms.Timer timer=new System.Windows.Forms.Timer { Interval=1000 };
  readonly Color bg=Color.FromArgb(19,17,25), panel=Color.FromArgb(31,27,41), accent=Color.FromArgb(166,128,230), text=Color.FromArgb(233,231,242), muted=Color.FromArgb(161,155,177);
  Label connection,summary,footer,processLabel;
  Button startButton,stopButton;
  DataGridView killsGrid,damageGrid,procGrid,mechanicGrid,reconciliationGrid;
  TextBox details,recovery,historyDetails;
  ComboBox historyChoice;
  CheckBox showChecks;
  Dictionary<string,string> names=new Dictionary<string,string>();
  Dictionary<string,object> state=new Dictionary<string,object>();
  List<Dictionary<string,object>> battles=new List<Dictionary<string,object>>();
  Process captureProcess;
  bool polling=false,allowClose=false,closing=false;
  string lastCaptureError="";
  readonly string baseUrl;

  public MeterWindow():this(null) {}
  public MeterWindow(string dataDirectory,string startupSave=null,string startupReplay=null) {
   root=LocateAppRoot();dataRoot=Path.GetFullPath(dataDirectory??Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Data"));Directory.CreateDirectory(dataRoot);baseUrl="http://127.0.0.1:"+ReservePort();
   Text="LoD Meter"; BackColor=bg; ForeColor=text; Font=new Font("Segoe UI",10); MinimumSize=new Size(1050,700); Size=new Size(1180,850); StartPosition=FormStartPosition.CenterScreen;
   try { var raw=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Path.Combine(root,"unit-names.json")));foreach(var kv in raw)names[kv.Key]=Convert.ToString(kv.Value); } catch {}
   var shell=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=1,RowCount=5,Padding=new Padding(18) };shell.RowStyles.Add(new RowStyle(SizeType.Absolute,90));shell.RowStyles.Add(new RowStyle(SizeType.Absolute,58));shell.RowStyles.Add(new RowStyle(SizeType.Absolute,132));shell.RowStyles.Add(new RowStyle(SizeType.Percent,100));shell.RowStyles.Add(new RowStyle(SizeType.Absolute,66));Controls.Add(shell);
   var heading=new TableLayoutPanel { Dock=DockStyle.Fill,ColumnCount=2 };heading.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));heading.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,290));
   var brand=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.TopDown,WrapContents=false };brand.Controls.Add(new Label { Text="LoD Meter",Font=new Font("Segoe UI Semibold",24),AutoSize=true,ForeColor=text });connection=new Label { Text="Connecting to capture…",AutoSize=true,ForeColor=muted };brand.Controls.Add(connection);heading.Controls.Add(brand,0,0);
   var controls=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.RightToLeft,Padding=new Padding(0,16,0,0) };startButton=Button("Start capture");stopButton=Button("Stop capture");startButton.Click+=async (s,e)=>await StartCapture();stopButton.Click+=async (s,e)=>await StopCapture();controls.Controls.Add(stopButton);controls.Controls.Add(startButton);heading.Controls.Add(controls,1,0);shell.Controls.Add(heading,0,0);ConfigureReferenceControls(shell,controls);
   summary=new Label { Dock=DockStyle.Fill,BackColor=panel,ForeColor=text,Padding=new Padding(14),Font=new Font("Segoe UI Semibold",11),Text="Ready. Open the game, then start capture." };shell.Controls.Add(BuildPortableControls(),0,1);shell.Controls.Add(summary,0,2);
   var tabs=new TabControl { Dock=DockStyle.Fill,Padding=new Point(16,8) };shell.Controls.Add(tabs,0,3);AddCombatReports(tabs);
   killsGrid=Grid(new []{"Unit","Kills","Session %","Last 15 min %","Last 15 min kills","Kills/min"});AddTab(tabs,"Kills",KillReportPanel());
   var damagePanel=new SplitContainer { Dock=DockStyle.Fill,Size=new Size(900,450),Orientation=Orientation.Horizontal,SplitterDistance=280,BackColor=bg };damageGrid=Grid(new []{"Unit","Damage","Share","DPS","Hits","Crit %"});details=Box();damagePanel.Panel1.Controls.Add(damageGrid);damagePanel.Panel2.Controls.Add(details);damageGrid.SelectionChanged+=(s,e)=>RenderDamageDetails();AddTab(tabs,"Damage",damagePanel);mechanicGrid=Grid(new []{"Mechanic · no hero owner","Damage","Share","DPS","Contributing hits"});var mechanicPanel=new Panel {Dock=DockStyle.Fill};mechanicPanel.Controls.Add(mechanicGrid);mechanicPanel.Controls.Add(new Label {Dock=DockStyle.Top,Height=54,ForeColor=muted,Text="Verified mechanic damage is included in total damage and excluded from hero damage and unknown damage.\r\n— means no verified mechanic amount has been captured."});AddTab(tabs,"Mechanics",mechanicPanel);reconciliationGrid=Grid(new []{"Category","Unassigned damage","DPS","Hits","Native share gap"});reconciliationGrid.Columns[0].FillWeight=230;reconciliationGrid.DefaultCellStyle.WrapMode=DataGridViewTriState.True;reconciliationGrid.AutoSizeRowsMode=DataGridViewAutoSizeRowsMode.AllCells;var reconciliationPanel=new Panel {Dock=DockStyle.Fill};reconciliationPanel.Controls.Add(reconciliationGrid);reconciliationPanel.Controls.Add(new Label {Dock=DockStyle.Top,Height=60,ForeColor=muted,Text="These amounts remain unassigned; no hero or verified mechanic damage is added.\r\nThe native share gap is the small arithmetic difference, not the full held-back damage."});AddTab(tabs,"Reconciliation",reconciliationPanel);AddReferenceReports(tabs);AddFarmingReport(tabs);AddUpdateControls(tabs);
   var procPanel=new TableLayoutPanel { Dock=DockStyle.Fill,RowCount=2,ColumnCount=1 };procPanel.RowStyles.Add(new RowStyle(SizeType.Absolute,38));procPanel.RowStyles.Add(new RowStyle(SizeType.Percent,100));showChecks=new CheckBox { Text="Include checks with no observed damage-producing call",AutoSize=true,ForeColor=muted,Dock=DockStyle.Fill };showChecks.CheckedChanged+=(s,e)=>RenderProcs();procGrid=Grid(new []{"Unit","Effect","Runtime checks / calls","Observed damage-producing calls"});procPanel.Controls.Add(showChecks,0,0);procPanel.Controls.Add(procGrid,0,1);AddTab(tabs,"Procs",procPanel);
   recovery=Box();AddTab(tabs,"Recovery",recovery);AddDiagnosticsReport(tabs);
   var historyPanel=new TableLayoutPanel { Dock=DockStyle.Fill,RowCount=2,ColumnCount=1 };historyPanel.RowStyles.Add(new RowStyle(SizeType.Absolute,40));historyPanel.RowStyles.Add(new RowStyle(SizeType.Percent,100));historyChoice=new ComboBox { Dock=DockStyle.Fill,DropDownStyle=ComboBoxStyle.DropDownList,BackColor=panel,ForeColor=text };historyDetails=Box();historyChoice.SelectedIndexChanged+=(s,e)=>RenderHistory();historyPanel.Controls.Add(historyChoice,0,0);historyPanel.Controls.Add(historyDetails,0,1);AddTab(tabs,"History",historyPanel);
   var bottom=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.TopDown,WrapContents=false };footer=new Label { AutoSize=true,ForeColor=muted,Text="Experimental capture · lethal-attacker credit does not prove Kill Gold ownership." };processLabel=new Label { AutoSize=true,ForeColor=muted,Text="Capture is independent of the game save and targeting settings." };bottom.Controls.Add(footer);bottom.Controls.Add(processLabel);shell.Controls.Add(bottom,0,4);
   timer.Tick+=async(s,e)=>await Poll();Shown+=async(s,e)=>{LoadDesktopSettings();try{await OpenStartupFiles(startupSave,startupReplay);}catch(Exception ex){lastCaptureError="Offline load failed: "+ex.Message;MessageBox.Show(this,lastCaptureError,"Offline files could not open",MessageBoxButtons.OK,MessageBoxIcon.Error);}timer.Start();await Poll();LoadHistory();};FormClosing+=HandleClosing;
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
  new string Name(object id) { var key=Str(id);string name;return key=="unattributed"?"No hero credited":names.TryGetValue(key,out name)?name:key; }
  bool Cap(string metric) { var arr=Get(state,"capabilities") as IEnumerable;if(arr==null)return false;foreach(var x in arr)if(Str(x)==metric)return true;return false; }
  void Render() {
   var connected=!replayMode&&Yes(Get(state,"connected"))&&Cap("capture");connection.Text=replayMode?"REPLAY · "+replayName:connected?"LIVE · receiving combat events":"Capture disconnected · showing last session";connection.ForeColor=connected?Color.FromArgb(104,220,176):muted;
   var seconds=Num(Get(state,"duration"));summary.Text="Damage  "+Compact(Get(state,"totalDamage"))+"     DPS  "+Compact(Get(state,"dps"))+"     Time  "+(seconds<60?seconds.ToString("0.0")+" s":TimeSpan.FromSeconds(seconds).ToString(@"hh\:mm\:ss"))+"\r\nKills  "+F(Get(state,"totalKills"))+"     /min  "+F(Get(state,"killsPerMinute"))+"     Unknown kills  "+F(Get(state,"unattributedKills"))+"\r\nHero damage  "+Compact(Get(state,"heroDamage"))+"     Mechanics  "+Compact(Get(state,"mechanicDamage"))+"\r\nPoison reconciliation  "+Compact(Get(state,"roundingResidualDamage"))+"     Unknown ownership  "+Compact(Get(state,"unknownOwnershipDamage")??Get(state,"unattributedDamage"));
   UpdateManagedControls();RenderDiagnostics();RenderCombat();
   var units=Rows(Get(state,"units"));var selected=damageGrid.SelectedRows.Count>0?Str(damageGrid.SelectedRows[0].Tag):null;killsGrid.Rows.Clear();damageGrid.Rows.Clear();
   foreach(var u in units.Where(x=>Str(Get(x,"id"))!="unattributed").OrderByDescending(x=>Num(Get(x,"kills")))) { var id=Get(u,"id");if(Get(u,"kills")!=null){int ix=killsGrid.Rows.Add(Name(id),F(Get(u,"kills")),Pct(Get(u,"sessionKillShare")),Pct(Get(u,"last15MinutesKillShare")),F(Get(u,"last15MinutesKills")),seconds>0?(Num(Get(u,"kills"))*60/seconds).ToString("0.0"):"—");killsGrid.Rows[ix].Tag=Str(id);} }
   if(Get(state,"unattributedKills")!=null) {var total=Num(Get(state,"totalKills"));var recent=Num(Get(state,"last15MinutesKills"));killsGrid.Rows.Add("No hero credited",F(Get(state,"unattributedKills")),total>0?Pct(Num(Get(state,"unattributedKills"))/total):"—",recent>0?Pct(Num(Get(state,"last15MinutesUnattributedKills"))/recent):"—",F(Get(state,"last15MinutesUnattributedKills")),"—");}
   foreach(var u in units.OrderByDescending(x=>Num(Get(x,"damage")))) {int ix=damageGrid.Rows.Add(Name(Get(u,"id")),Compact(Get(u,"damage")),Pct(Get(u,"damageShare")),Compact(Get(u,"dps")),F(Get(u,"hits")),Pct(Get(u,"critRate")));damageGrid.Rows[ix].Tag=Str(Get(u,"id"));if(selected==Str(Get(u,"id")))damageGrid.Rows[ix].Selected=true;}
   mechanicGrid.Rows.Clear();foreach(var pair in new []{new []{"poison-mist-defense","Poison Mist Defense"},new []{"lightning-barrier","Lightning Barrier"}}){var m=Rows(Get(state,"mechanics")).FirstOrDefault(x=>Str(Get(x,"id"))==pair[0]);mechanicGrid.Rows.Add(pair[1],m==null?"—":Compact(Get(m,"damage")),m==null?"—":(Num(Get(m,"share"))*100).ToString("0.0000")+"%",m==null?"—":Compact(Get(m,"dps")),m==null?"—":F(Get(m,"hits")));}
   RenderReconciliation(seconds);RenderDamageDetails();RenderProcs();RenderReferenceReports();RenderFarming();recovery.Text="Shared Castle recovery\r\n\r\n"+(Cap("hp_recovery")?"Actual HP restored: "+F(Get(state,"hpRestored")):"HP restoration: not captured yet")+"\r\n"+(Cap("mp_recovery")?"Actual Mana restored: "+F(Get(state,"mpRestored")):"Mana restoration: not captured yet")+"\r\n\r\nMissing measurements are unavailable, not zero.\r\nAll deployed units share Castle HP and Mana.";
   footer.Text="Experimental · unverified Kill Gold ownership · dropped events: "+F(Get(state,"lostEvents"))+" · delayed procs and criticals are incomplete.";
  }
  void RenderReconciliation(double seconds){if(reconciliationGrid==null)return;reconciliationGrid.Rows.Clear();foreach(var pair in new []{new []{"native-share-exceeds-hp","Poison · verified source, amount unresolved"},new []{"native-share-underfill","Poison · verified source, rounding remainder"}}){var row=Rows(Get(state,"poisonReconciliation")).FirstOrDefault(x=>Str(Get(x,"cause"))==pair[0]);reconciliationGrid.Rows.Add(pair[1],row==null?"—":F(Get(row,"damage")),row==null?"—":Compact(Get(row,"dps")),row==null?"—":F(Get(row,"hits")),row==null?"—":Num(Get(row,"partitionDifference")).ToString("+0.########;-0.########;0"));}var unknown=Get(state,"unknownOwnershipDamage")??Get(state,"unattributedDamage");reconciliationGrid.Rows.Add("Unknown ownership",Compact(unknown),seconds>0?Compact(Num(unknown)/seconds):"—",F(Get(state,"unknownOwnershipHits")),"—");}
  void RenderDamageDetails() { if(details==null||damageGrid.SelectedRows.Count==0)return;var id=Str(damageGrid.SelectedRows[0].Tag);var u=Rows(Get(state,"units")).FirstOrDefault(x=>Str(Get(x,"id"))==id);if(u==null)return;var lines=new List<string>();lines.Add(Name(id)+" · "+id);lines.Add("");lines.Add("Damage by source");foreach(var kv in Dict(Get(u,"bySource")))lines.Add("  "+(kv.Key=="武器技能"?"Weapon skill":kv.Key)+": "+F(kv.Value));lines.Add("");lines.Add("Damage by element");foreach(var kv in Dict(Get(u,"byElement")))lines.Add("  "+kv.Key+": "+F(kv.Value));details.Lines=lines.ToArray(); }
  void RenderProcs() { if(procGrid==null)return;procGrid.Rows.Clear();foreach(var p in Rows(Get(state,"procs")).Where(x=>showChecks.Checked||Num(Get(x,"activations"))>0).OrderByDescending(x=>Num(Get(x,"activations"))))procGrid.Rows.Add(Name(Get(p,"ownerId")),Str(Get(p,"proc")),F(Get(p,"attempts")),F(Get(p,"activations"))); }
  void LoadHistory() { try {var d=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Path.Combine(root,"saved-history.json")));battles=Rows(Get(d,"battles"));for(int i=0;i<battles.Count;i++)historyChoice.Items.Add(Str(Get(battles[i],"displayTitle"))+" · saved report "+(i+1));if(battles.Count>0)historyChoice.SelectedIndex=0;} catch {historyDetails.Text="No imported battle reports available.";} }
  void RenderHistory() { int i=historyChoice.SelectedIndex;if(i<0||i>=battles.Count)return;var b=battles[i];var lines=new List<string>();lines.Add(Str(Get(b,"displayTitle"))+" — saved report, not live capture");lines.Add("No kill or proc counts are inferred from this report.");lines.Add("");foreach(var h in Rows(Get(b,"heroes")))lines.Add(Name(Get(h,"heroId"))+"   Damage "+Compact(Get(h,"totalDamage"))+"   DPS "+Compact(Get(h,"dps")));lines.Add("");lines.Add("Shared Castle report:");lines.Add(json.Serialize(Get(b,"castle")));historyDetails.Lines=lines.ToArray(); }
 }
}
