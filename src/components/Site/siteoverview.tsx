import React from "react";
import { StackItems } from "@/components/Stackitem/StackItem";
import BoltIcon from "@mui/icons-material/Bolt";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf";
import CloudIcon from "@mui/icons-material/Cloud";
import ReactECharts from "echarts-for-react";
import { Card, CardContent } from "@/components/ui/card"; // shadcn card

export const Siteoverview = ({ details }: { details: any[] }) => {
      const chartOption = {
    title: {
      text: "Activepower",
    },
    tooltip: {
      trigger: "axis",
    },
    legend: {
      data: ["Email", "Union Ads", "Video Ads", "Direct", "Search Engine"],
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    toolbox: {
      feature: {
        saveAsImage: {},
      },
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        name: "Inv-01",
        type: "line",
        stack: "Total",
        data: [120, 132, 101, 134, 90, 230, 210],
      },
      {
        name: "INV-02",
        type: "line",
        stack: "Total",
        data: [220, 182, 191, 234, 290, 330, 310],
      },
      {
        name: "INV-03",
        type: "line",
        stack: "Total",
        data: [150, 232, 201, 154, 190, 330, 410],
      },
      {
        name: "INV-04",
        type: "line",
        stack: "Total",
        data: [320, 332, 301, 334, 390, 330, 320],
      },
      {
        name: "INV-05",
        type: "line",
        stack: "Total",
        data: [820, 932, 901, 934, 1290, 1330, 1320],
      },
        {
        name: "INV-06",
        type: "line",
        stack: "Total",
           data: [320, 332, 301, 334, 390, 330, 320],
      },
    ],
  };
  return (
    <div>
    <div className="flex flex-row gap-4 w-full">
      {details?.map((item, index) => (
        <React.Fragment key={index}>
          <StackItems
            data="Capacity"
            title="DC Capacity"
            subtitle="AC Capacity"
            icon={<BoltIcon sx={{ fontSize: 40, color: "#00e673" }} />}
            value={`${item.installationCapacity} kWp`}
            subvalue={`${item.invertersCapacity} kWp`}
            backgroundColor="#ccfffc"
          />
          <StackItems
            data="Gen"
            title="Today Energy"
            subtitle="Active Power"
            icon={<TrendingUpIcon sx={{ fontSize: 40, color: "#474aeb" }} />}
            value={item.sumOfTodayEnergy}
            subvalue={item.sumOfActivePower}
            backgroundColor="#ebeafa"
          />
          <StackItems
            data="Tem"
            title="Module Temp"
            subtitle="Ambient Temp"
            icon={<EnergySavingsLeafIcon sx={{ fontSize: 40, color: "#f98c06" }} />}
            value={item.moduleTemperature}
            subvalue={item.ambientTemperature}
            backgroundColor="#fceacf"
          />
          <StackItems
            data="todayEvents"
            title="Co2"
            subtitle="Trees Planted"
            icon={<CloudIcon sx={{ fontSize: 40, color: "#13b6ec" }} />}
            value={item.todayEvents}
            subvalue={item.co2}
            backgroundColor="#ccf0ff"
          />
          <StackItems
            data="Cuf"
            title="CUF"
            subtitle="PR"
            value={item.cuf}
            subvalue={item.performanceRatio}
            color={item.performanceRatio > 100 ? "red" : "black"}
            backgroundColor="#f9f2bf"
          />
            <StackItems
                data="Specific Yield"
              value={(item?.specificYield)?.toFixed(1)}
                backgroundColor="#f2e0d9"
              />
          {/* <StackItems
            data="Specific Yield"
            value={Number(item.specificYield).toFixed(2)}
            backgroundColor="#f2e0d9"
          /> */}
        </React.Fragment>
      ))}
    </div>
  <div className="flex gap-4 mt-8">
  <div className="flex-1">
    <Card>
      <ReactECharts option={chartOption} style={{ height: "400px", width: "100%" }} />
    </Card>
  </div>
  <div className="flex-1">
    <Card>
      <ReactECharts option={chartOption} style={{ height: "400px", width: "100%" }} />
    </Card>
  </div>
</div>

    </div>
  );
};
