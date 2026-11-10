using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;

namespace LoDMeter {
 public partial class MeterWindow {
  DataGridView farmingGrid;
  TreeView farmingSources;
  Label farmingSummary;
  ComboBox farmingProjection;
  TabControl farmingViews;
  void AddFarmingReport(TabControl tabs) {
   var layout=new TableLayoutPanel {Dock=DockStyle.Fill,ColumnCount=1,RowCount=4,AutoScroll=true,AutoScrollMinSize=new Size(0,370)};
   layout.RowStyles.Add(new RowStyle(SizeType.Absolute,58));layout.RowStyles.Add(new RowStyle(SizeType.Absolute,145));layout.RowStyles.Add(new RowStyle(SizeType.Absolute,40));layout.RowStyles.Add(new RowStyle(SizeType.Percent,100));
   farmingSummary=new Label {Dock=DockStyle.Fill,ForeColor=muted,Padding=new Padding(6),Text="Reward capture unavailable. No native award hook has been verified for this build."};
   farmingGrid=Grid(new []{"Resource","Total","Session/min","1 min/min","5 min/min","Projected/h"});farmingGrid.RowTemplate.Height=28;farmingGrid.DefaultCellStyle.Font=new Font("Segoe UI",9);farmingGrid.DefaultCellStyle.Padding=new Padding(2);farmingGrid.ColumnHeadersDefaultCellStyle.Font=new Font("Segoe UI",9);farmingGrid.ColumnHeadersHeight=38;
   foreach(DataGridViewColumn column in farmingGrid.Columns)column.MinimumWidth=68;
   var controls=new FlowLayoutPanel {Dock=DockStyle.Fill,Padding=new Padding(4)};controls.Controls.Add(new Label {Text="Hourly projection from",AutoSize=true,Padding=new Padding(0,5,0,0)});
   farmingProjection=ReportChoice(new []{"Session","Last 1 minute","Last 5 minutes"});farmingProjection.Width=145;farmingProjection.SelectedIndex=2;farmingProjection.SelectedIndexChanged+=(s,e)=>RenderFarming();controls.Controls.Add(farmingProjection);
   farmingSources=ReportTree();layout.Controls.Add(farmingSummary,0,0);layout.Controls.Add(farmingGrid,0,1);layout.Controls.Add(controls,0,2);layout.Controls.Add(farmingSources,0,3);farmingViews=new TabControl {Dock=DockStyle.Fill};AddTab(farmingViews,"Resources",layout);AddTab(farmingViews,"Rift Profit",CreateRiftProfitPanel());AddTab(tabs,"Farming",farmingViews);RenderFarming();
  }
  static string FarmingSourceName(string value) {switch(value){case "combat":return "Combat";case "rift_boss":return "Rift boss farming";case "treasure_realm":return "Treasure Realm";case "other":return "Other verified source";default:return "Unknown source";}}
  void RenderFarming() {
   if(farmingGrid==null||farmingProjection==null)return;
   var farming=Dict(Get(state,"farming"));var rows=Rows(Get(farming,"rows"));farmingGrid.Rows.Clear();farmingSources.BeginUpdate();farmingSources.Nodes.Clear();
   bool any=false;
   foreach(var resource in new []{"gold","diamonds","exp"}) {
    var row=rows.FirstOrDefault(r=>Str(Get(r,"resource"))==resource)??new Dictionary<string,object>();
    var title=resource=="gold"?"Gold":resource=="diamonds"?"Diamonds":"EXP";var available=Yes(Get(row,"available"));any|=available;
    var windows=Dict(Get(row,"windows"));var minute=Dict(Get(windows,"60"));var five=Dict(Get(windows,"300"));
    var projection=farmingProjection.SelectedIndex==0?Get(row,"perHour"):Get(farmingProjection.SelectedIndex==1?minute:five,"perHour");
    farmingGrid.Rows.Add(title,available?(Get(row,"total")==null?Str(Get(row,"totalExact")):F(Get(row,"total"))):"Unavailable",available?Precise(Get(row,"perMinute")):"—",available?Precise(Get(minute,"perMinute")):"—",available?Precise(Get(five,"perMinute")):"—",available?Precise(projection):"—");
    var parent=ReportHeading(title+(available?" · observed awarded income":" · unavailable"),resource);
    if(available)foreach(var source in Rows(Get(row,"sources")))parent.Nodes.Add(FarmingSourceName(Str(Get(source,"source")))+": "+F(Get(source,"total"))+" total · "+Precise(Get(source,"perMinute"))+"/min");
    else parent.Nodes.Add("No verified award stream. Inventory and spending are not income.");
    farmingSources.Nodes.Add(parent);parent.Expand();
   }
   farmingSources.EndUpdate();RenderRiftProfit();
   farmingSummary.Text=!any?"Reward capture unavailable. Native award hooks remain disabled pending local validation.":(Yes(Get(farming,"paused"))?"Paused · active-time windows frozen. ":"")+(Yes(Get(farming,"complete"))?"Observed awarded income · ":"Incomplete capture · hourly projections unavailable · ")+"Rates use observed time; only explicit pauses are excluded. Sources need evidence.";
  }
  void CheckFarmingReport(Dictionary<string,object> report) {
   var original=state;var file=Path.Combine(Path.GetTempPath(),"lod-synthetic-farming-"+Guid.NewGuid().ToString("N")+".ndjson");
   try {
    File.WriteAllText(file,"{\"kind\":\"capability\",\"id\":\"g\",\"t\":0,\"metric\":\"reward_gold\",\"available\":true}\n{\"kind\":\"reward\",\"id\":\"synthetic-award\",\"t\":30,\"resource\":\"gold\",\"amount\":60,\"actual\":true,\"awardId\":\"synthetic-only\"}\n{\"kind\":\"capability\",\"id\":\"tick\",\"t\":60,\"metric\":\"capture\",\"available\":true}\n");
    state=ReadReplayFile(file).GetAwaiter().GetResult();RenderFarming();
    var gold=Rows(Get(Dict(Get(state,"farming")),"rows")).First(r=>Str(Get(r,"resource"))=="gold");
    if(Num(Get(gold,"perMinute"))!=60||Num(Get(gold,"perHour"))!=3600)throw new InvalidOperationException("Farming rates or projections failed.");
    if(farmingGrid.Rows.Count!=3||Convert.ToString(farmingGrid.Rows[0].Cells[1].Value)!="60"||Convert.ToString(farmingGrid.Rows[1].Cells[1].Value)!="Unavailable")throw new InvalidOperationException("Farming replay binding or unavailable resources failed.");
    compactToggle.Checked=true;RenderFarming();if(farmingGrid.Rows.Count!=3)throw new InvalidOperationException("Compact farming report failed.");compactToggle.Checked=false;
    CheckRiftProfitReport(report);report["farmingSyntheticReplay"]=true;report["farmingUnavailableResources"]=true;report["farmingCompactMode"]=true;
   } finally {state=original;RenderFarming();if(File.Exists(file))File.Delete(file);}
  }
 }
}
