// import React from "react";
// import { Card, CardContent } from "@/components/ui/card";
// import { Progress } from "@/components/ui/progress";
// import { Separator } from "@/components/ui/separator";
// import { DashboardQuery } from "@/integrations/Services/dashboardService";

// export function SiteStatusCardPage() {
//   const SiteStatistics = {
//     activeCount: 1,
//     offlineCount: 0,
//     downCount: 0,
//     warningCount: 0,
//     roofTop: 0,
//     utility: 1,
//   };

//   const dashboardDetails = {
//     totalTodayEnergy: "780.93 MWh",
//     sumOfTotalEnergy: "1463.77 GWh",
//     co2: "0.52 T",
//   };

//   return (
//     <div className="h-full w-full">
//       <SiteStatusCard
//         SiteStatistics={SiteStatistics}
//         dashboardDetails={dashboardDetails}
//       />
//     </div>
//   );
// }

// function SiteStatusCard({
//   SiteStatistics,
//   dashboardDetails,
// }: {
//   SiteStatistics: any;
//   dashboardDetails: any;
// }) {
//   return (
//     <Card className="h-full w-full p-4 space-y-4 border">
//       <CardContent className="p-0 space-y-4">
//         {/* 🔹 Site Status */}
//         <div className="space-y-2">
//           <div className="flex justify-between items-center">
//             <h2 className="text-sm font-bold text-gray-800">Site Status</h2>
//             <span className="text-green-600">●</span>
//           </div>
//           <StatusItem label="Active" value={SiteStatistics.activeCount} color="text-green-600" progressColor="bg-green-600" />
//           <StatusItem label="Down" value={SiteStatistics.downCount} color="text-red-600" progressColor="bg-red-600" />
//           <StatusItem label="Warning" value={SiteStatistics.warningCount} color="text-yellow-500" progressColor="bg-yellow-500" />
//           <StatusItem label="Offline" value={SiteStatistics.offlineCount} color="text-gray-400" progressColor="bg-gray-400" />
//         </div>

//         <Separator />

//         {/* 🔹 Total Sites */}
//         <div className="bg-muted p-3 rounded-lg space-y-2">
//           <h2 className="text-sm font-bold text-gray-800">Total Sites</h2>
//           <div className="flex justify-between text-sm">
//             <div>
//               <p className="text-xs text-gray-500">Roof Top</p>
//               <p className="font-semibold">{SiteStatistics.roofTop}</p>
//             </div>
//             <div>
//               <p className="text-xs text-gray-500">Utility</p>
//               <p className="font-semibold">{SiteStatistics.utility}</p>
//             </div>
//           </div>
//         </div>

//         <Separator />

//         {/* 🔹 Energy Overview */}
//         <div className="space-y-3">
//           <EnergyItem icon="🌲" label="Today Energy" value={dashboardDetails.totalTodayEnergy} />
//           <EnergyItem icon="📦" label="Total Energy" value={dashboardDetails.sumOfTotalEnergy} />
//           <EnergyItem icon="☁️" label="Co₂ Avoided" value={dashboardDetails.co2} />
//         </div>
//       </CardContent>
//     </Card>
//   );
// }

// function StatusItem({
//   label,
//   value,
//   color,
//   progressColor,
// }: {
//   label: string;
//   value: number;
//   color: string;
//   progressColor: string;
// }) {
//   return (
//     <div className="flex items-center justify-between text-sm font-medium">
//       <div className={`flex items-center gap-2 ${color}`}>
//         <span>{label}</span>
//       </div>
//       <div className="flex items-center gap-2">
//         <Progress value={value ? 100 : 0} className="w-20 h-2 bg-gray-200">
//           <div className={`h-2 ${progressColor}`} />
//         </Progress>
//         <span className={`text-xs ${color}`}>{value}</span>
//       </div>
//     </div>
//   );
// }

// function EnergyItem({
//   icon,
//   label,
//   value,
// }: {
//   icon: string;
//   label: string;
//   value: string;
// }) {
//   return (
//     <div className="flex justify-between items-center bg-white rounded-md px-3 py-2 text-sm shadow-sm border">
//       <div className="flex items-center gap-2">
//         <span className="text-lg">{icon}</span>
//         <span className="font-semibold text-gray-700">{label}</span>
//       </div>
//       <div className="font-bold text-green-700">{value}</div>
//     </div>
//   );
// }

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { getDonutChartOptions } from "@/lib/pie3dConfig";
import { useQuery } from "@tanstack/react-query";
import { DashboardQuery, dashboardService, FetchDashboardDetailsByUserId } from "@/integrations/Services/dashboardService";
export function SiteStatusCardPage() {
    const userId = sessionStorage.getItem('userId') ?? '3';
  const { data, isLoading, isError } = useQuery({
    queryKey: [DashboardQuery.GET_DASHBOARD_DETAILS,userId],
    queryFn: () =>dashboardService.FetchDashboardDetailsByUserId(userId),
  });
  

  if (isLoading) return <div>Loading...</div>;
  if (isError || !data) return <div>Error loading dashboard details.</div>;

  const SiteStatistics = {
    activeCount: data.activeCount,
    offlineCount: data.offlineCount,
    downCount: data.downCount,
    warningCount: data.warningCount,
    roofTop: data.roofTopCount,
    utility: data.utilityCount,
  };

  const dashboardDetails = {
    totalTodayEnergy: data.totalTodayEnergy,
    sumOfTotalEnergy: data.sumOfTotalEnergy,
    co2: data.co2,
  };

  return (
    <div className="h-full w-full">
      <SiteStatusCard
        SiteStatistics={SiteStatistics}
        dashboardDetails={dashboardDetails}
      />
    </div>
  );
}

function SiteStatusCard({
  SiteStatistics,
  dashboardDetails,
}: {
  SiteStatistics: any;
  dashboardDetails: any;
}) {
  const donutOptions = getDonutChartOptions(SiteStatistics);

  return (
    <Card className="h-full w-full p-4 space-y-6 border">
      <CardContent className="p-0 space-y-6">
        {/* 🔹 Donut Chart with Custom Legend */}
        <div>
          <h2 className="text-sm font-bold text-gray-800 mb-2">Site Status</h2>
          <div className="flex items-center justify-between gap-6">
            {/* Donut Chart */}
            <div className="w-1/2 flex justify-center">
              <HighchartsReact
                highcharts={Highcharts}
                options={donutOptions}
                containerProps={{ style: { width: "100%", height: "250px" } }}
              />
            </div>

            {/* Custom Legend */}
            <div className="w-1/2 flex flex-col justify-center gap-3 text-sm">
              <LegendItem
                label="Active"
                value={SiteStatistics.activeCount}
                color="bg-green-600"
              />
              <LegendItem
                label="Down"
                value={SiteStatistics.downCount}
                color="bg-red-600"
              />
              <LegendItem
                label="Warning"
                value={SiteStatistics.warningCount}
                color="bg-yellow-500"
              />
              <LegendItem
                label="Offline"
                value={SiteStatistics.offlineCount}
                color="bg-gray-400"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* 🔹 Total Sites with Horizontal Bars */}
        <div className="bg-muted p-3 rounded-lg space-y-3 border">
          <h2 className="text-sm font-bold text-gray-800 mb-2">Total Sites</h2>
          <BarItem label="Rooftop" value={SiteStatistics.roofTop} color="bg-red-500" />
          <BarItem label="Utility" value={SiteStatistics.utility} color="bg-red-700" />
        </div>

        <Separator />

        {/* 🔹 Energy Overview as Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <EnergyCard
            value={dashboardDetails.totalTodayEnergy}
            label="Today Generation"
            bgColor="bg-blue-500"
            textColor="text-white"
          />
          <EnergyCard
            value={dashboardDetails.sumOfTotalEnergy}
            label="Total Generation"
            bgColor="bg-green-600"
            textColor="text-white"
          />
          <EnergyCard
            value={dashboardDetails.co2}
            label="CO₂ Avoided (T)"
            bgColor="bg-indigo-600"
            textColor="text-white"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function LegendItem({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <span className="font-medium">{label}</span>
      </div>
      <span className="font-bold text-gray-800">{value}</span>
    </div>
  );
}

function BarItem({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const width = Math.max(value * 15, 30); // adjust bar width

  return (
    <div className="flex items-center gap-4">
      <div className="w-20 text-sm font-medium text-gray-700">{label}</div>
      <div className="flex-1 bg-gray-200 h-4 rounded-md overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${width}px` }} />
      </div>
      <div className="w-8 text-right font-semibold text-sm">{value}</div>
    </div>
  );
}

function EnergyCard({
  label,
  value,
  bgColor,
  textColor,
}: {
  label: string;
  value: string;
  bgColor: string;
  textColor: string;
}) {
  return (
    <div
      className={`rounded-lg shadow-md p-4 ${bgColor} ${textColor} flex flex-col items-center justify-center`}
    >
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm mt-1">{label}</div>
    </div>
  );
}
