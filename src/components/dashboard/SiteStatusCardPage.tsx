import { useState, useEffect } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/utils/common/components/loader";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getDonutChartOptions } from "@/lib/pie3dConfig";
import {
  DashboardQuery,
  SiteQuery,
  dashboardService,
  FetchGlobalSiteDetails,
} from "@/integrations/Services/dashboardService";
import { useMutationFn } from "@/utils/common/queryUtils";

// ---------------- PAGE COMPONENT ----------------

type SiteStatusCardPageProps = {
  selectStatus: string | null;
  selectedId:any;
  onSelectStatusChange: (status: string | null) => void;
};


export function SiteStatusCardPage({
  selectStatus,
  onSelectStatusChange,
  selectedId
}: SiteStatusCardPageProps) {
  const userId = sessionStorage.getItem("userId");
  const [globalSiteDetails, setGlobalSiteDetails] = useState<any>({});
  const [SelectedStatus, setSelectedStatus] = useState<string | null>(
    selectStatus
  );

const siteIds = selectedId.map(item => item.siteId).join(",");
console.log(siteIds); 

  useEffect(() => {
    setSelectedStatus(selectStatus);
  }, [selectStatus]);

  // notify parent whenever local state changes
  useEffect(() => {
    onSelectStatusChange(SelectedStatus);
  }, [SelectedStatus, onSelectStatusChange]);

  // Fetch dashboard details
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [DashboardQuery.GET_DASHBOARD_DETAILS, userId],
    queryFn: () => dashboardService.FetchDashboardDetailsByUserId(userId),
  });

  // Mutation for global site details
  const postMutation = useMutationFn(
    FetchGlobalSiteDetails,
    DashboardQuery.GET_DASHBOARD_DETAILS
  );

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
   const siteIds = Array.isArray(selectedId)
  ? selectedId.map(item => item.siteId) // already returns [2,3,4,5]
  : selectedId?.siteId
  ? [selectedId.siteId]                // wrap single id in array
  : [];

    const payload = {
      siteIds:siteIds, // example IDs
      todayDate: today,
    };

    postMutation.mutate(
      { data: payload },
      {
        onSuccess: (response) => {
          setGlobalSiteDetails(response);
        },
      }
    );
  }, [selectedId]);

  // Fetch site list for map
  const {
    data: siteParamData,
    isLoading: isSiteLoading,
    isError: isSiteError,
  } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

 if (isLoading || isSiteLoading)
  return (
    <div className="w-full h-[300px] flex items-center justify-center">
      <Loader />
    </div>
  );


  // prepare stats
  const SiteStatistics = {
    activeCount: data.activeCount ?? 0,
    offlineCount: data.offlineCount ?? 0,
    downCount: data.downCount ?? 0,
    warningCount: data.warningCount ?? 0,
  };

  // prepare dashboard details
  const dashboardDetails = {
    totalTodayEnergy: data.totalTodayEnergy ?? "-",
    totalActivePower: data.totalActivePower ?? "-",
    co2: data.co2 ?? "-",
    irradiation: globalSiteDetails.todayIrradition
      ? `${globalSiteDetails.todayIrradition} kWh/m²`
      : "-",
    sumOfTotalEnergy: data.sumOfTotalEnergy ?? "-",
    performanceRatio: globalSiteDetails.todayPR
      ? `${globalSiteDetails.todayPR} %`
      : "-",
    specificYield: globalSiteDetails.todaySpecificYield
      ? `${globalSiteDetails.todaySpecificYield} %`
      : "-",
    cuf: data.totalCuf?.replace("%", " %") ?? "-",
    totalMonthlyEnergy: globalSiteDetails.currentMonthGen ?? "-",
    totalYearlyEnergy: globalSiteDetails.currentYearGen ?? "-",
  revenue: globalSiteDetails.currentMonthRev
  ? `${globalSiteDetails.currentMonthRev}`
  : "-",
    alerts: data.alerts ?? "-",
    totalportfoliocapacity: data.portfolioCapacity
      ? `${data.portfolioCapacity} kW`
      : "-",
  };

  return (
    <div className="h-full w-full">
      <SiteStatusCard
        SiteStatistics={SiteStatistics}
        dashboardDetails={dashboardDetails}
        selectedStatus={SelectedStatus}
        onStatusSelect={setSelectedStatus} // local setter
      />
    </div>
  );
}


// ---------------- CARD COMPONENT ----------------
function SiteStatusCard({
  SiteStatistics,
  dashboardDetails,
  selectedStatus,
  onStatusSelect,
}: {
  SiteStatistics: any;
  dashboardDetails: any;
  selectedStatus?: string | null;
  onStatusSelect: (status: string) => void;
}) {
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");

 const donutOptions = {
  ...getDonutChartOptions(SiteStatistics),
  chart: {
    ...getDonutChartOptions(SiteStatistics).chart,
    backgroundColor: isDark ? "#111827" : "",
  },
  plotOptions: {
    ...getDonutChartOptions(SiteStatistics).plotOptions,
    pie: {
      ...getDonutChartOptions(SiteStatistics).plotOptions?.pie,
      cursor: "pointer",
      point: {
        events: {
          click: function () {
            // `this.name` is usually the label of the slice ("Active", "Down", etc.)
            handleStatusClick(this.name);
          },
        },
      },
    },
  },
};


  const totalSites =
    SiteStatistics.activeCount +
    SiteStatistics.downCount +
    SiteStatistics.warningCount +
    SiteStatistics.offlineCount;

const handleStatusClick = (status: string) => {
    console.log("Clicked status:", status);
    onStatusSelect(status);
  };

  return (
    <Card className="h-full w-full p-4 space-y-6 border dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100">
      <CardContent className="p-0 space-y-6">
        <div className="space-y-4">
          {/* Donut Chart and Legend */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="w-full lg:w-3/4 flex justify-center">
              <HighchartsReact
                highcharts={Highcharts}
                options={donutOptions}
                containerProps={{ style: { width: "100%", height: "250px" } }}
              />
            </div>
            <div className="w-full lg:w-1/4 flex flex-col gap-2 px-2 text-sm">
              <LegendItem
                onClick={handleStatusClick}
                label="Active"
                value={SiteStatistics.activeCount}
                color="bg-green-600"
              />
              <LegendItem
                onClick={handleStatusClick}
                label="Down"
                value={SiteStatistics.downCount}
                color="bg-red-600"
              />
              <LegendItem
                onClick={handleStatusClick}
                label="Warning"
                value={SiteStatistics.warningCount}
                color="bg-yellow-500"
              />
              <LegendItem
                onClick={handleStatusClick}
                label="Offline"
                value={SiteStatistics.offlineCount}
                color="bg-gray-400"
              />
            </div>
          </div>

          {/* Total Sites */}
          <div className="w-full text-center mt-2 cursor-pointer"   onClick={() => handleStatusClick(null)}>
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-300 mb-1"     >
              Total Sites

            </h2>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalSites}
            </div>
          </div>
        </div>

        <Separator className="dark:bg-gray-700" />

        {/* Energy Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <EnergyCard
            value={dashboardDetails.totalportfoliocapacity}
            label="Total Portfolio Capacity"
            bgColor="bg-red-100 dark:bg-red-900"
            textColor="text-red-800 dark:text-red-200"
          />
          <EnergyCard
            value={dashboardDetails.sumOfTotalEnergy}
            label="Total Generation"
            bgColor="bg-cyan-100 dark:bg-cyan-900"
            textColor="text-cyan-800 dark:text-cyan-200"
          />
          <EnergyCard
            value={dashboardDetails.totalTodayEnergy}
            label="Today Generation"
            bgColor="bg-sky-200 dark:bg-sky-900"
            textColor="text-blue-800 dark:text-blue-200"
          />
          <EnergyCard
            value={dashboardDetails.totalActivePower}
            label="Active Power"
            bgColor="bg-indigo-100 dark:bg-indigo-900"
            textColor="text-indigo-800 dark:text-indigo-200"
          />
          <EnergyCard
            value={dashboardDetails.totalYearlyEnergy}
            label="Total Generation current year"
            showFullValue
            bgColor="bg-teal-100 dark:bg-teal-900"
            textColor="text-teal-800 dark:text-teal-200"
          />
          <EnergyCard
            value={dashboardDetails.totalMonthlyEnergy}
            label="Total Generation current month"
            showFullValue
            bgColor="bg-orange-100 dark:bg-orange-900"
            textColor="text-orange-800 dark:text-orange-200"
          />
          <EnergyCard
            value={dashboardDetails.performanceRatio}
            label="PR"
            bgColor="bg-pink-100 dark:bg-pink-900"
            textColor="text-pink-800 dark:text-pink-200"
          />
          <EnergyCard
            value={dashboardDetails.cuf}
            label="CUF"
            bgColor="bg-purple-100 dark:bg-purple-900"
            textColor="text-purple-800 dark:text-purple-200"
          />
          <EnergyCard
            value={dashboardDetails.specificYield}
            label="Specific Yield"
            bgColor="bg-green-100 dark:bg-green-900"
            textColor="text-green-800 dark:text-green-200"
          />
          <EnergyCard
            value={dashboardDetails.irradiation}
            label="Insolation"
            bgColor="bg-yellow-100 dark:bg-yellow-900"
            textColor="text-yellow-800 dark:text-yellow-200"
          />
          <EnergyCard
            value={dashboardDetails.co2}
            label="CO₂ avoided"
            bgColor="bg-green-100 dark:bg-green-900"
            textColor="text-green-800 dark:text-green-200"
          />
          <EnergyCard
            value={dashboardDetails.revenue }
            label="Revenue Generation"
            bgColor="bg-lime-100 dark:bg-lime-900"
            textColor="text-lime-800 dark:text-lime-200"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------- LEGEND ITEM ----------------
function LegendItem({
  label,
  value,
  color,
  onClick,
}: {
  label: string;
  value: number;
  color: string;
  onClick?: (label: string) => void;
}) {
  return (
    <div
      onClick={() => onClick?.(label)}
      className="flex items-center justify-between w-full min-w-0 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded cursor-pointer"
    >
      <div className="flex items-center gap-2 overflow-hidden">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <span className="font-medium truncate dark:text-gray-300">{label}</span>
      </div>
      <span className="font-bold text-gray-800 dark:text-gray-200">
        {value}
      </span>
    </div>
  );
}

// ---------------- ENERGY CARD ----------------
function EnergyCard({
  label,
  value,
  bgColor,
  textColor,
  showFullValue = false,
  unit = "",
}: {
  label: string;
  value: string | number;
  bgColor: string;
  textColor: string;
  showFullValue?: boolean;
  unit?: string;
}) {
  let displayValue: string =
    typeof value === "number" ? value.toFixed(2) : (value as string);

  if (!showFullValue && typeof value === "number") {
    displayValue = value >= 100 ? value.toFixed(0) : value.toFixed(2);
  }

  return (
    <div
      className={`rounded-lg shadow-md p-4 ${bgColor} ${textColor} 
      flex flex-col items-center justify-center text-center 
      break-words min-h-[100px] transition-colors`}
    >
      <div className="text-lg font-bold leading-tight break-words max-w-full overflow-hidden text-ellipsis">
        {displayValue}
        {unit && <span className="text-sm ml-1">{unit}</span>}
      </div>
      <div className="text-sm mt-1 break-words">{label}</div>
    </div>
  );
}
