using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Windows.Forms;

namespace LoDMeter {
 public partial class MeterWindow {
  TreeView damageReport,effectReport;
  ComboBox damageGrouping,effectGrouping;
  Label killReportSummary,effectReportSummary;
  TextBox bossReport;
  CheckBox compactToggle,pinToggle,includeEffectChecks;
  TableLayoutPanel desktopShell;
  TabControl reportTabs;
  Size expandedSize;
  readonly Color reportBlue=Color.FromArgb(81,172,255),reportGold=Color.FromArgb(255,180,74);
  readonly Font reportHeadingFont=new Font("Segoe UI Semibold",10);
  protected override bool ShowWithoutActivation {get{return Environment.GetEnvironmentVariable("LOD_RENDER_PREVIEW")=="1"||base.ShowWithoutActivation;}}

  TreeView ReportTree() { return new TreeView {Dock=DockStyle.Fill,BackColor=bg,ForeColor=text,BorderStyle=BorderStyle.None,ShowLines=false,ShowRootLines=false,ShowPlusMinus=true,FullRowSelect=true,HideSelection=false,ItemHeight=24,Indent=18,Font=new Font("Segoe UI",10)}; }
  ComboBox ReportChoice(string[] values) { var choice=new ComboBox {DropDownStyle=ComboBoxStyle.DropDownList,BackColor=panel,ForeColor=text,Width=200};choice.Items.AddRange(values);choice.SelectedIndex=0;return choice; }
  Control KillReportPanel() {
   var panel=new Panel {Dock=DockStyle.Fill};killReportSummary=new Label {Dock=DockStyle.Top,Height=58,ForeColor=reportGold,Padding=new Padding(8),Text="Final-hit kills · session share · last 15 minutes\r\nAwaiting captured kills."};
   panel.Controls.Add(killsGrid);panel.Controls.Add(killReportSummary);return panel;
  }
  void AddReferenceReports(TabControl tabs) {
   reportTabs=tabs;
   var damagePanel=new Panel {Dock=DockStyle.Fill};damageReport=ReportTree();
   var damageHeader=new FlowLayoutPanel {Dock=DockStyle.Top,Height=48,Padding=new Padding(8)};
   damageHeader.Controls.Add(new Label {Text="Group damage by",AutoSize=true,Padding=new Padding(0,5,6,0)});
   damageGrouping=ReportChoice(new []{"Source / skill label","Damage element"});damageGrouping.SelectedIndexChanged+=(s,e)=>RenderReferenceReports();damageHeader.Controls.Add(damageGrouping);
   damagePanel.Controls.Add(damageReport);damagePanel.Controls.Add(damageHeader);AddTab(tabs,"Breakdown",damagePanel);
   var effectPanel=new Panel {Dock=DockStyle.Fill};effectReport=ReportTree();
   var effectHeader=new FlowLayoutPanel {Dock=DockStyle.Top,Height=45,Padding=new Padding(8)};
   effectGrouping=ReportChoice(new []{"Damage-producing calls","CC landing outcomes"});effectGrouping.Width=225;effectGrouping.SelectedIndexChanged+=(s,e)=>RenderReferenceReports();effectHeader.Controls.Add(effectGrouping);
   includeEffectChecks=new CheckBox {Text="Include checks without damage",AutoSize=true,ForeColor=muted};includeEffectChecks.CheckedChanged+=(s,e)=>RenderReferenceReports();effectHeader.Controls.Add(includeEffectChecks);
   effectReportSummary=new Label {Dock=DockStyle.Top,Height=58,ForeColor=muted,Padding=new Padding(8)};
   effectPanel.Controls.Add(effectReport);effectPanel.Controls.Add(effectReportSummary);effectPanel.Controls.Add(effectHeader);AddTab(tabs,"Effects",effectPanel);
   bossReport=Box();bossReport.Font=new Font("Segoe UI",11);bossReport.TabStop=false;bossReport.GotFocus+=(s,e)=>bossReport.DeselectAll();AddTab(tabs,"Boss & defense",bossReport);
  }
  void ConfigureReferenceControls(TableLayoutPanel shell,FlowLayoutPanel controls) {
   desktopShell=shell;
   pinToggle=new CheckBox {Text="Always on top",AutoSize=true,ForeColor=muted,Margin=new Padding(3,0,3,0)};pinToggle.CheckedChanged+=(s,e)=>TopMost=pinToggle.Checked;
   compactToggle=new CheckBox {Text="Compact",AutoSize=true,ForeColor=muted,Margin=new Padding(3,0,3,0)};compactToggle.CheckedChanged+=(s,e)=>{
    var compact=compactToggle.Checked;
    if(compact){expandedSize=Size;MinimumSize=new Size(560,520);Size=new Size(640,760);}else{MinimumSize=new Size(1050,700);Size=expandedSize;}
    desktopShell.RowStyles[1].Height=compact?0:58;desktopShell.GetControlFromPosition(0,1).Visible=!compact;
    desktopShell.Padding=new Padding(compact?10:18);damageGrid.RowTemplate.Height=compact?25:34;killsGrid.RowTemplate.Height=compact?25:34;
   };
   controls.Controls.Add(pinToggle);controls.Controls.Add(compactToggle);
  }
  static string Precise(object value) {return value==null?"—":Num(value).ToString("N2");}
  static string Percent2(object value) {return value==null?"—":(Num(value)*100).ToString("0.00")+"%";}
  static string HitCount(object value) {return value==null?"—":Math.Abs(Num(value))<1000?Num(value).ToString("N0"):Compact(value);}
  void ExportReportPreview(string tab,string file) {
   reportTabs.SelectedTab=reportTabs.TabPages.Cast<TabPage>().First(p=>p.Text==tab);PerformLayout();Application.DoEvents();
   using(var bitmap=new Bitmap(Width,Height)){DrawToBitmap(bitmap,new Rectangle(Point.Empty,Size));bitmap.Save(file);}
  }
  TreeNode ReportHeading(string text,string key) {return new TreeNode(text) {Tag=key,ForeColor=reportBlue,NodeFont=reportHeadingFont};}
  static HashSet<string> ExpandedNodes(TreeView tree) {return new HashSet<string>(tree.Nodes.Cast<TreeNode>().Where(n=>n.IsExpanded).Select(n=>Convert.ToString(n.Tag)));}

  void RenderReferenceReports() {
   if(damageReport==null||effectReport==null||bossReport==null)return;
   var units=Rows(Get(state,"units"));var expanded=ExpandedNodes(damageReport);var first=damageReport.Nodes.Cast<TreeNode>().All(n=>n.Tag==null);
   damageReport.BeginUpdate();damageReport.Nodes.Clear();
   foreach(var unit in units.OrderByDescending(u=>Num(Get(u,"damage")))){
    var id=Str(Get(unit,"id"));var parent=ReportHeading(Name(id)+": "+Compact(Get(unit,"damage"))+" ("+Pct(Get(unit,"damageShare"))+")  |  "+Compact(Get(unit,"dps"))+"/s",id);
    var key=damageGrouping.SelectedIndex==1?"elements":"sources";
    foreach(var row in Rows(Get(unit,key))){parent.Nodes.Add(new TreeNode(Str(Get(row,"label"))+": "+Pct(Get(row,"unitShare"))+"  "+Compact(Get(row,"damage"))+", "+HitCount(Get(row,"hits"))+" hits, avg "+Compact(Get(row,"averageHit"))+"  |  "+Compact(Get(row,"dps"))+"/s") {ForeColor=Str(Get(row,"key"))=="unknown"?muted:text});}
    damageReport.Nodes.Add(parent);if(first||expanded.Contains(id))parent.Expand();
   }
   if(units.Count==0)damageReport.Nodes.Add("Awaiting measured damage. Replay a recording or start capture.");
   damageReport.EndUpdate();
   if(killReportSummary!=null)killReportSummary.Text="Final-hit kills · share of session · share of last 15 minutes\r\nTotal kills: "+Compact(Get(state,"totalKills"))+"   ("+Precise(Get(state,"killsPerMinute"))+"/min)   ·   Last 15 min: "+Compact(Get(state,"last15MinutesKills"))+"   ·   No hero credited: "+Compact(Get(state,"unattributedKills"));
   RenderEffectsReport();RenderBossReport();
  }
  void RenderEffectsReport() {
   var cc=effectGrouping.SelectedIndex==1;var rows=Rows(Get(state,cc?"controlReports":"procReports"));
   if(!cc&&!includeEffectChecks.Checked)rows=rows.Where(r=>Num(Get(r,"damageCalls"))>0).ToList();
   var expanded=ExpandedNodes(effectReport);var first=effectReport.Nodes.Cast<TreeNode>().All(n=>n.Tag==null);
   effectReport.BeginUpdate();effectReport.Nodes.Clear();
   if(cc){
    effectReportSummary.Text=rows.Count==0?"Landing and immunity outcomes have not been captured. Proc checks do not establish whether a CC effect landed.":"Verified CC attempts and outcomes. Landing % remains unavailable when any outcome is unknown.";
   }else{effectReportSummary.Text="Checks and confirmed synchronous damage-producing calls. These are not CC landing percentages; delayed effects may be missing.";}
   foreach(var row in rows){
    var effect=Str(Get(row,"effect"));var count=Get(row,cc?"attempts":"damageCalls");var rate=Get(row,cc?"attemptsPerMinute":"callsPerMinute");
    var header=effect+": "+Precise(rate)+"/min  |  "+HitCount(count)+"  ("+Pct(Get(row,cc?"shareOfAttempts":"shareOfDamageCalls"))+" of "+(cc?"attempts":"damage calls")+")";
    if(cc)header+="  |  landed "+Pct(Get(row,"landingRate"));else header+="  |  "+HitCount(Get(row,"checks"))+" checks (all units)";
    var parent=ReportHeading(header,(cc?"cc:":"proc:")+effect);
    foreach(var unit in Rows(Get(row,"units"))){
     if(!cc&&!includeEffectChecks.Checked&&Num(Get(unit,"damageCalls"))==0)continue;
     var text=Name(Get(unit,"ownerId"))+": "+Precise(Get(unit,cc?"attemptsPerMinute":"callsPerMinute"))+"/min  |  "+HitCount(Get(unit,cc?"attempts":"damageCalls"));
     text+=cc?"  |  landed "+Pct(Get(unit,"landingRate"))+", immune "+HitCount(Get(unit,"immune"))+", unknown "+HitCount(Get(unit,"unknown")):" damage calls  |  "+HitCount(Get(unit,"checks"))+" checks  |  landed —";
     parent.Nodes.Add(new TreeNode(text));
    }
    effectReport.Nodes.Add(parent);if(first||expanded.Contains(Str(parent.Tag)))parent.Expand();
   }
   if(rows.Count==0)effectReport.Nodes.Add(cc?"No verified CC outcome events in this recording.":"No proc observations in this recording.");
   effectReport.EndUpdate();
  }
  void RenderBossReport() {
   var lines=new List<string>();var defense=Dict(Get(state,"defense"));
   lines.Add("CASTLE DEFENSE AGAINST BOSSES");lines.Add("");
   if(defense.Count==0){lines.Add("Defense has not been captured in this recording.");lines.Add("New captures can observe the current Castle stat bonuses.");}
   else{
    lines.Add("General DR: "+Precise(Get(defense,"generalPoints"))+" points  ·  "+Percent2(Get(defense,"generalRate"))+" reduction");
    lines.Add("Elite / Boss DR: "+Precise(Get(defense,"bossPoints"))+" points  ·  "+Percent2(Get(defense,"bossRate"))+" reduction of remaining damage");
    lines.Add("Combined stat-based boss reduction: "+Percent2(Get(defense,"bossCombinedRate")));
    lines.Add("General and Boss DR multiply. Boss attacks use the Boss category; ranged/melee DR do not add another layer.");
    lines.Add("Other incoming-damage effects may apply separately.");lines.Add("");
    lines.Add("Last defense sample: "+Precise(Get(defense,"ageSeconds"))+" seconds before the recording's latest event.");
    lines.Add("Other categories: Ranged "+Precise(Get(defense,"rangedPoints"))+"  ·  Melee "+Precise(Get(defense,"meleePoints"))+" points");
   }
   var rift=Dict(Get(state,"rift"));lines.Add("");lines.Add("RIFT OBSERVATIONS");lines.Add("Boss HP: "+Compact(Get(rift,"bossHp")));lines.Add("Castle HP: "+Compact(Get(rift,"castleHp")));lines.Add("Diamonds/min: "+Precise(Get(rift,"diamondsPerMinute")));lines.Add("Observed survival: "+Precise(Get(rift,"survivalDuration"))+" s");
   lines.Add("");lines.Add("— means no supporting event has been captured. Kill Gold ownership remains unverified.");bossReport.Lines=lines.ToArray();
  }
 }
}
