using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
namespace LoDMeter {
 public partial class MeterWindow {
  DataGridView diagnosticsGrid,critTelemetryGrid,goldTelemetryGrid;
  TextBox diagnosticsWarnings;
  TabControl diagnosticsViews;
  void AddDiagnosticsReport(TabControl tabs){
   diagnosticsViews=new TabControl {Dock=DockStyle.Fill};
   var overview=new TableLayoutPanel {Dock=DockStyle.Fill,ColumnCount=1,RowCount=2};
   overview.RowStyles.Add(new RowStyle(SizeType.Percent,68));overview.RowStyles.Add(new RowStyle(SizeType.Percent,32));
   diagnosticsGrid=Grid(new []{"Measurement","Status / value","Meaning"});
   diagnosticsGrid.Columns[2].FillWeight=220;
   diagnosticsWarnings=Box();diagnosticsWarnings.Font=new Font("Segoe UI",10);diagnosticsWarnings.ForeColor=Color.FromArgb(244,204,120);
   overview.Controls.Add(diagnosticsGrid,0,0);overview.Controls.Add(diagnosticsWarnings,0,1);AddTab(diagnosticsViews,"Overview",overview);
   critTelemetryGrid=Grid(new []{"Hero","All hits","Known hits","Critical hits","Known-hit rate","All-hit rate","Critical HP loss","Coverage"});
   AddTab(diagnosticsViews,"Critical hits",critTelemetryGrid);
   goldTelemetryGrid=Grid(new []{"Source / hero","Observed exact Gold","Coverage","Gold/min","Gold/hour"});
   AddTab(diagnosticsViews,"Gold rewards",goldTelemetryGrid);
   runtimeEvidence=Box();var raw=new Panel {Dock=DockStyle.Fill};var export=Button("Export JSON");export.Dock=DockStyle.Top;
   export.Click+=(s,e)=>{using(var dialog=new SaveFileDialog {Filter="JSON diagnostics|*.json",FileName="lod-diagnostics.json",InitialDirectory=dataRoot,OverwritePrompt=true})if(dialog.ShowDialog(this)==DialogResult.OK){try{File.WriteAllText(dialog.FileName,runtimeEvidence.Text);}catch(Exception ex){MessageBox.Show(this,ex.Message,"Could not export diagnostics");}}};
   raw.Controls.Add(runtimeEvidence);raw.Controls.Add(export);AddTab(diagnosticsViews,"Raw / export",raw);
   foreach(var grid in new []{diagnosticsGrid,critTelemetryGrid,goldTelemetryGrid}){grid.DefaultCellStyle.WrapMode=DataGridViewTriState.True;grid.AutoSizeRowsMode=DataGridViewAutoSizeRowsMode.AllCells;grid.DefaultCellStyle.Font=new Font("Segoe UI",9);}
   AddTab(tabs,"Diagnostics",diagnosticsViews);
  }
  void RenderDiagnostics(){
   var d=Dict(Get(state,"diagnostics"));diagnosticsGrid.Rows.Clear();
   foreach(var r in Rows(Get(d,"summary")))diagnosticsGrid.Rows.Add(Get(r,"metric"),Get(r,"value"),Get(r,"detail"));
   diagnosticsWarnings.Text="";var warnings=Get(d,"warnings") as System.Collections.IEnumerable;
   if(warnings!=null)foreach(var w in warnings)diagnosticsWarnings.AppendText("• "+Str(w)+"\r\n");
   if(d.Count==0){diagnosticsGrid.Rows.Add("Telemetry","Unavailable","Load a recording or start an approved capture");diagnosticsWarnings.Text="New native observers are disabled. Missing evidence is not zero.";}
   var t=Dict(Get(state,"telemetry"));var crit=Dict(Get(t,"crit"));critTelemetryGrid.Rows.Clear();
   foreach(var r in Rows(Get(crit,"rows")))critTelemetryGrid.Rows.Add(Name(Get(r,"ownerId")),F(Get(r,"hits")),F(Get(r,"knownHits")),Num(Get(r,"knownHits"))>0?F(Get(r,"critHits")):"Unavailable",Get(r,"knownHitRate")==null?"Unavailable":Pct(Get(r,"knownHitRate")),Get(r,"critRate")==null?"Unavailable":Pct(Get(r,"critRate")),Num(Get(r,"knownHits"))>0?Exact(Get(r,"critDamage")):"Unavailable",Get(r,"coverage"));
   var gold=Dict(Get(t,"gold"));goldTelemetryGrid.Rows.Clear();
   goldTelemetryGrid.Rows.Add("All accepted Gold",Exact(Get(gold,"observedExact")),Yes(Get(gold,"complete"))?"Complete":"Unavailable",RiftRate(Get(gold,"perMinute")),RiftRate(Get(gold,"perHour")));
   foreach(var r in Rows(Get(gold,"sources")))goldTelemetryGrid.Rows.Add(Get(r,"source"),Exact(Get(r,"observedExact")),Yes(Get(r,"complete"))?"Complete":"Partial / unavailable",RiftRate(Get(r,"perMinute")),RiftRate(Get(r,"perHour")));
   foreach(var r in Rows(Get(gold,"heroes")))goldTelemetryGrid.Rows.Add((Get(r,"ownerId")==null?"Unknown reward owner":Name(Get(r,"ownerId")))+" / "+Str(Get(r,"source")),Exact(Get(r,"observedExact")),"Verified observed contribution","Unavailable","Unavailable");
   foreach(var r in Rows(Get(gold,"modifiers")))goldTelemetryGrid.Rows.Add("Modifier / "+Str(Get(r,"modifier")),Exact(Get(r,"value")),"Context only; not income","—","—");
   runtimeEvidence.Text=json.Serialize(new Dictionary<string,object>{{"diagnostics",Get(state,"diagnostics")},{"capture",Get(state,"capture")},{"quality",Get(state,"quality")},{"telemetry",Get(state,"telemetry")},{"unattributedDamageReasons",Get(state,"unattributedDamageReasons")}});
  }
  void CheckDiagnosticsReport(Dictionary<string,object> report){
   state=ReadReplayFile(Path.Combine(root,"samples","phase5-synthetic.ndjson")).GetAwaiter().GetResult();RenderDiagnostics();
   if(critTelemetryGrid.Rows.Count!=1||Convert.ToString(critTelemetryGrid.Rows[0].Cells[3].Value)!="1"||Convert.ToString(goldTelemetryGrid.Rows[0].Cells[1].Value)!="9007199254740993")throw new InvalidOperationException("Diagnostics telemetry binding or precision failed");
   if(!runtimeEvidence.Text.Contains("9007199254740993")||diagnosticsGrid.Rows.Count<10)throw new InvalidOperationException("Diagnostics overview/raw view missing");
   state=ReadReplayFile(Path.Combine(root,"samples","combat-first-200-events.ndjson")).GetAwaiter().GetResult();RenderDiagnostics();
   if(!diagnosticsWarnings.Text.Contains("unavailable"))throw new InvalidOperationException("Missing coverage was presented as measured");
   report["diagnosticsExactGold"]="9007199254740993";report["diagnosticsCritBinding"]=true;report["diagnosticsMissingCoverageUnavailable"]=true;report["diagnosticsRawExportAvailable"]=true;
  }
 }
}
