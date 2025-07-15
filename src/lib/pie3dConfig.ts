import * as Highcharts from "highcharts";

export function getDonutChartOptions(SiteStatistics: any): Highcharts.Options {
  return {
    chart: {
      type: "pie",
      height: 250,
    },
    title: {
      text: null,
    },
    tooltip: {
      pointFormat: "{series.name}: <b>{point.y}</b>",
    },
    accessibility: {
      point: {
        valueSuffix: "",
      },
    },
    legend: {
      enabled: false, // we use custom legend
    },
    plotOptions: {
      pie: {
        innerSize: "60%",
        allowPointSelect: true,
        cursor: "pointer",
        dataLabels: {
          enabled: true,
          format: "{point.name}: {point.y}",
        },
      },
    },
    series: [
      {
        type: "pie",
        name: "Sites",
        data: [
          { name: "Active", y: SiteStatistics.activeCount, color: "#16a34a" },
          { name: "Down", y: SiteStatistics.downCount, color: "#dc2626" },
          { name: "Warning", y: SiteStatistics.warningCount, color: "#f59e0b" },
          { name: "Offline", y: SiteStatistics.offlineCount, color: "#9ca3af" },
        ],
      },
    ],
  };
}
