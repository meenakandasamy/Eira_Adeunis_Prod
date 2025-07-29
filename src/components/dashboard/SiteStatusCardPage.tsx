import React from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getDonutChartOptions } from "@/lib/pie3dConfig";
import {
  DashboardQuery,
  SiteQuery,
  dashboardService,
  FetchGlobalSiteDetails
} from "@/integrations/Services/dashboardService";
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'

export function SiteStatusCardPage() {
  const userId = sessionStorage.getItem("userId") ?? "3";

  // ✅ Fetch Dashboard Details
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [DashboardQuery.GET_DASHBOARD_DETAILS, userId],
    queryFn: () => dashboardService.FetchDashboardDetailsByUserId(userId),
  });

  // ✅ Fetch Site List for real-time site parameters
  const {
    data: siteParamData,
    isLoading: isSiteLoading,
    isError: isSiteError,
  } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });
 const globalSitePayload = {
   siteIds: [5, 6],
    todayDate: new Date().toISOString().split("T")[0],
  };

  // Fetch Global Site Details
  const {
    data: globalSiteDetails,
    isLoading: isGlobalLoading,
    isError: isGlobalError,
  } = useQuery({
    queryKey: [DashboardQuery.GET_GLOBAL_SITE_DETAILS, userId],
    queryFn: () =>
      dashboardService.FetchGlobalSiteDetails(userId, globalSitePayload),
    enabled: !!siteParamData,
  });

  // Show loading / error states
  if (isLoading || isSiteLoading || isGlobalLoading) return <div>Loading...</div>;
  if (isError || isSiteError || isGlobalError || !data || !siteParamData || !globalSiteDetails)
    return <div>Error loading data.</div>;


  // ✅ Site Statistics for Donut
  const SiteStatistics = {
    activeCount: data.activeCount ?? 0,
    offlineCount: data.offlineCount ?? 0,
    downCount: data.downCount ?? 0,
    warningCount: data.warningCount ?? 0,
    roofTop: data.roofTopCount ?? 0,
    utility: data.utilityCount ?? 0,
  };

  // ✅ Get first site for real-time PR, CUF, etc.
  const siteParam = Array.isArray(siteParamData) ? siteParamData[1] : {};

  // ✅ Merge Dashboard & Site Param
  const dashboardDetails = {
    totalTodayEnergy: data.totalTodayEnergy ?? "-",
    totalActivePower: data.totalActivePower ?? "-",
    co2: data.co2 ?? "-",
    irradiation: siteParam.irradiation ?? "-",
    sumOfTotalEnergy: data.sumOfTotalEnergy ?? "-",
    performanceRatio: siteParam.performanceRatio ?? "-", // ✅ PR from site
    specificYield: siteParam.specificYield ?? "-", // ✅ Specific Yield from site
    cuf: siteParam.cuf ?? "-", // ✅ CUF from site
    totalMonthlyEnergy: data.totalMonthlyEnergy ?? "-",
    totalYearlyEnergy: data.totalYearlyEnergy ?? "-",
    revenue: data.revenue ?? "-",
    alerts: data.alerts ?? "-",
  };

 const postglobalsitedetails = useMutationFn(
   FetchGlobalSiteDetails,
  SiteQuery.VITE_GET_GLOBALSITEDETAILS,
  )

 postglobalsitedetails.mutate(
  {
    siteIds: [5, 6],  // ✅ Replace with actual site IDs
    todayDate: new Date().toISOString().split("T")[0],
  },
  {
    onSuccess: (response) => {
      // ✅ Save global site details into state (if needed)
      console.log("✅ Global site response:", response);
      // Do something with response if needed (e.g., setGlobalDetails(response))
    },
    onError: (error) => {
      console.error("❌ Error fetching global site details:", error);
    },
  }
);

  console.log("🧪 Dashboard Details", dashboardDetails);
  console.log("✅ SiteParamData", siteParamData);

  return (
    <div className="h-full w-full">
      <SiteStatusCard
        SiteStatistics={SiteStatistics}
        dashboardDetails={dashboardDetails}
      />
    </div>
  );
}

// ✅ Main Component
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
        {/* 🔹 Site Status and Donut */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            {/* Chart */}
            <div className="w-full md:w-3/4 flex flex-col items-center justify-center">
              <HighchartsReact
                highcharts={Highcharts}
                options={donutOptions}
                containerProps={{ style: { width: "100%", height: "250px" } }}
              />
            </div>

            {/* Legend */}
            <div className="w-full md:w-1/4 grid grid-cols-2 gap-5 px-1 text-sm">
              <LegendItem label="Active" value={SiteStatistics.activeCount} color="bg-green-600" />
              <LegendItem label="Down" value={SiteStatistics.downCount} color="bg-red-600" />
              <LegendItem label="Warning" value={SiteStatistics.warningCount} color="bg-yellow-500" />
              <LegendItem label="Offline" value={SiteStatistics.offlineCount} color="bg-gray-400" />
            </div>
          </div>

          {/* Total Sites */}
          <div className="w-full text-center mt-4">
            <h2 className="text-sm font-bold text-gray-800 mb-1">Total Sites</h2>
            <div className="text-2xl font-bold text-gray-900">
              {SiteStatistics.activeCount +
                SiteStatistics.downCount +
                SiteStatistics.warningCount +
                SiteStatistics.offlineCount}
            </div>
          </div>
        </div>

        <Separator />

        {/* ✅ Energy Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <EnergyCard value={dashboardDetails.totalportfoliocapacity} label="Total Portfolio Capacity" bgColor="bg-red-100" textColor="text-red-800" />
          <EnergyCard value={dashboardDetails.sumOfTotalEnergy} label="Total Generation " bgColor="bg-cyan-100" textColor="text-cyan-800" />
          <EnergyCard value={dashboardDetails.totalTodayEnergy} label="Today Generation" bgColor="bg-sky-200" textColor="text-blue-800" />
          <EnergyCard value={dashboardDetails.totalActivePower} label="Active Power " bgColor="bg-indigo-100" textColor="text-indigo-800" />
          <EnergyCard value={dashboardDetails.totalYearlyEnergy} label="Year to Date " bgColor="bg-teal-100" textColor="text-teal-800" />
          <EnergyCard value={dashboardDetails.totalMonthlyEnergy} label="Month to Date " bgColor="bg-orange-100" textColor="text-orange-800" />
          <EnergyCard value={dashboardDetails.performanceRatio} label="PR (%)" bgColor="bg-pink-100" textColor="text-pink-800" />
          <EnergyCard value={dashboardDetails.cuf} label="CUF (%)" bgColor="bg-purple-100" textColor="text-purple-800" />
          <EnergyCard value={dashboardDetails.specificYield} label="Specific Yield" bgColor="bg-green-100" textColor="text-green-800" />
          <EnergyCard value={dashboardDetails.irradiation} label="Insolation (kWh/m²)" bgColor="bg-yellow-100" textColor="text-yellow-800" />
          <EnergyCard value={dashboardDetails.co2} label="CO₂ avoided (T)" bgColor="bg-green-100" textColor="text-green-800" />
          <EnergyCard value={dashboardDetails.revenue} label="Revenue Generation" bgColor="bg-lime-100" textColor="text-lime-800" />
        </div>
      </CardContent>
    </Card>
  );
}

// ✅ Reusable Components
function LegendItem({ label, value, color }: { label: string; value: number; color: string }) {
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

function EnergyCard({
  label,
  value,
  bgColor,
  textColor,
}: {
  label: string;
  value: string | number;
  bgColor: string;
  textColor: string;
}) {
  // ✅ Format value: max 3 digits like 5.77 or 123
  const formattedValue =
    typeof value === "number"
      ? value >= 100
        ? value.toFixed(0) // No decimal if ≥ 100
        : value.toFixed(2) // Two decimals if < 100
      : value;

  return (
    <div
      className={`rounded-lg shadow-md p-4 ${bgColor} ${textColor} flex flex-col items-center justify-center`}
    >
      <div className="text-2xl font-bold">{formattedValue}</div>
      <div className="text-sm mt-1">{label}</div>
    </div>
  );
}
