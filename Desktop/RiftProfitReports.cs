using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
namespace LoDMeter {
 public partial class MeterWindow {
  Label riftSummary;
  DataGridView riftMetrics,riftHistory,riftComparisons;
  static string Exact(object value){return value==null?"Unavailable":Convert.ToString(value);}
  static string RiftRate(object value){return Exact(Get(Dict(value),"decimal"));}
  Control CreateRiftProfitPanel(){
   var panel=new TableLayoutPanel {Dock=DockStyle.Fill,ColumnCount=1,RowCount=3};
   panel.RowStyles.Add(new RowStyle(SizeType.Absolute,78));panel.RowStyles.Add(new RowStyle(SizeType.Absolute,88));panel.RowStyles.Add(new RowStyle(SizeType.Percent,100));
   riftSummary=new Label {Dock=DockStyle.Fill,ForeColor=reportGold,Padding=new Padding(6),Text="Rift Profit · Unavailable"};
   riftMetrics=Grid(new []{"Gross Diamonds","Spent","Net","Net/min","Net/hour","Completed","Avg completion (s)","Avg net/mission"});
   var pages=new TabControl {Dock=DockStyle.Fill};
   riftHistory=Grid(new []{"Mission / Boss ID","Outcome","Duration (s)","Rift cost","Other spending","Gross","Net","Net/min","Boss kill (s)","Boss DPS","Castle survived","Coverage"});
   riftComparisons=Grid(new []{"Comparison","Attempts","Completed","Net","Net/min","Avg completion (s)"});
   AddTab(pages,"Mission history",riftHistory);AddTab(pages,"Bosses & formations",riftComparisons);
   foreach(var grid in new []{riftMetrics,riftHistory,riftComparisons}){grid.AutoSizeColumnsMode=DataGridViewAutoSizeColumnsMode.None;foreach(DataGridViewColumn column in grid.Columns)column.Width=125;grid.DefaultCellStyle.Font=new Font("Segoe UI",9);grid.DefaultCellStyle.Padding=new Padding(2);grid.ColumnHeadersDefaultCellStyle.Font=new Font("Segoe UI",9);grid.ColumnHeadersDefaultCellStyle.Padding=new Padding(2);grid.ColumnHeadersHeight=46;}
   riftHistory.Columns[0].Width=230;riftHistory.Columns[11].Width=220;riftComparisons.Columns[0].Width=260;
   panel.Controls.Add(riftSummary,0,0);panel.Controls.Add(riftMetrics,0,1);panel.Controls.Add(pages,0,2);return panel;
  }
  void RenderRiftProfit(){
   if(riftSummary==null)return;var p=Dict(Get(state,"riftProfit"));var longTerm=Dict(Get(p,"longTerm"));
   riftSummary.Text="Rift Profit · "+(Yes(Get(p,"available"))?"settled mission accounting":"Unavailable — awaiting verified income, spending and mission coverage")+"\r\nBest boss ID (mission rate): "+Exact(Get(p,"bestBossId"))+"\r\nIncluding preparation/repeat overhead: "+RiftRate(Get(longTerm,"netPerMinute"))+" net/min · Overhead: "+Exact(Get(longTerm,"overheadSeconds"))+" s";
   if(Rows(Get(p,"rows")).Any(r=>Str(Get(r,"evidence"))=="synthetic"))riftSummary.Text="SYNTHETIC REPLAY · "+riftSummary.Text;
   riftMetrics.Rows.Clear();riftMetrics.Rows.Add(Exact(Get(p,"grossDiamonds")),Exact(Get(p,"diamondsSpent")),Exact(Get(p,"netDiamonds")),RiftRate(Get(p,"netPerMinute")),RiftRate(Get(p,"netPerHour")),Exact(Get(p,"completedMissions")),Exact(Get(p,"averageCompletionSeconds")),RiftRate(Get(p,"averageNetPerMission")));
   riftHistory.Rows.Clear();foreach(var r in Rows(Get(p,"rows")))riftHistory.Rows.Add(Str(Get(r,"missionId"))+" / "+Exact(Get(r,"bossId")),Exact(Get(r,"outcome")),Exact(Get(r,"durationSeconds")),Exact(Get(r,"riftCost")),Exact(Get(r,"otherSpending")),Exact(Get(r,"grossDiamonds")),Exact(Get(r,"netDiamonds")),RiftRate(Get(r,"netPerMinute")),Exact(Get(r,"bossKillSeconds")),Exact(Get(r,"bossDps")),Exact(Get(r,"castleSurvived")),Yes(Get(r,"available"))?"Covered through settlement":"Unavailable / incomplete");
   riftComparisons.Rows.Clear();foreach(var key in new []{"bosses","formations"})foreach(var r in Rows(Get(p,key)))riftComparisons.Rows.Add(key+" / "+Exact(Get(r,"id")),Exact(Get(r,"missions")),Exact(Get(r,"completedMissions")),Exact(Get(r,"netDiamonds")),RiftRate(Get(r,"netPerMinute")),Exact(Get(r,"averageCompletionSeconds")));
  }
  void CheckRiftProfitReport(Dictionary<string,object> report){
   var file=Path.Combine(root,"samples","rift-profit-synthetic.ndjson");state=ReadReplayFile(file).GetAwaiter().GetResult();RenderRiftProfit();
   var p=Dict(Get(state,"riftProfit"));if(Str(Get(p,"netDiamonds"))!="40"||riftHistory.Rows.Count!=1||Convert.ToString(riftMetrics.Rows[0].Cells[2].Value)!="40")throw new InvalidOperationException("Rift profit replay binding failed");
   state=new Dictionary<string,object>();RenderRiftProfit();if(Convert.ToString(riftMetrics.Rows[0].Cells[2].Value)!="Unavailable")throw new InvalidOperationException("Missing Rift coverage displayed profit");
   report["riftSyntheticNetDiamonds"]="40";report["riftMissingCoverageUnavailable"]=true;
  }
 }
}
