import { createFileRoute, useRouter } from "@tanstack/react-router";
import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  dashboardService,
  SiteQuery,
} from "@/integrations/Services/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomTable } from "@/components/table/customTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, BarChart3 } from "lucide-react";

export const Route = createFileRoute("/user/QuickInsightsTable")({
  component: QuickInsightsTable,
});

interface QuickInsightPageProps {
  selectedStatus: string | null;
}

// Utility function → strip units and keep only numbers
const stripUnits = (val: any) => {
  if (val === null || val === undefined) return "-";
  if (typeof val === "number") return val; // already numeric
  if (typeof val === "string") {
    const num = val.match(/[\d.]+/g); // extract numeric part
    return num ? num.join("") : val;
  }
  return val;
};

export function QuickInsightsTable({ selectedStatus }: QuickInsightPageProps) {
  const userId = sessionStorage.getItem("userId") ?? "3";
  const router = useRouter();

  const {
    data = [],
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
    refetchOnWindowFocus: false,
    staleTime: 0,
  });

  // Table headers WITH UNITS
  const headcells: Array<HeadCell> = [
    { id: "statussiteName", label: "Site", defaultView: true, view: true, filterable: true },
    { id: "totalportfoliocapacity", label: "Portfolio Cap ", defaultView: true, view: true, filterable: true },
    { id: "totalenergy", label: "Total Gen (MWh)", defaultView: true, view: true, filterable: true },
    { id: "sumOfTodayEnergy", label: "Today Gen (kWh)", defaultView: true, view: true, filterable: true },
    { id: "sumOfActivePower", label: "Active Pwr (kW)", defaultView: true, view: true, filterable: true },
    { id: "totalGenYr", label: "Year Gen (GWh)", defaultView: true, view: true, filterable: true },
    { id: "totalGenMonth", label: "Month Gen (MWh)", defaultView: true, view: true, filterable: true },
    { id: "inverter", label: "Inverters", defaultView: true, view: true, filterable: true },
    { id: "performanceRatio", label: "PR (%)", defaultView: true, view: true, filterable: true },
    { id: "cuf", label: "CUF (%)", defaultView: true, view: true, filterable: true },
    { id: "specificYield", label: "Spec. Yield ", defaultView: true, view: true, filterable: true },
    { id: "insolation", label: "Insolation (kWh/m²)", defaultView: true, view: true, filterable: true },
    
    { id: "co2", label: "CO₂ Avoid (T)", defaultView: true, view: true, filterable: true },
    { id: "lastUpdatedTimestamp", label: "Last Updated", defaultView: true, view: true, filterable: true },
  ];

  const rows = useMemo(() => {
    if (isLoading || isFetching) {
      return Array.from({ length: 10 }).map(() => ({
        siteName: <Skeleton className="h-6 w-24" />,
        totalportfoliocapacity: <Skeleton className="h-6 w-16" />,
        totalenergy: <Skeleton className="h-6 w-16" />,
        sumOfTodayEnergy: <Skeleton className="h-6 w-16" />,
        sumOfActivePower: <Skeleton className="h-6 w-16" />,
        totalGenYr: <Skeleton className="h-6 w-16" />,
        totalGenMonth: <Skeleton className="h-6 w-16" />,
        inverter: <Skeleton className="h-6 w-16" />,
        irradiation: <Skeleton className="h-6 w-16" />,
        performanceRatio: <Skeleton className="h-6 w-16" />,
        cuf: <Skeleton className="h-6 w-16" />,
        specificYield: <Skeleton className="h-6 w-16" />,
        insolation: <Skeleton className="h-6 w-16" />,
        co2: <Skeleton className="h-6 w-16" />,
        lastUpdatedTimestamp: <Skeleton className="h-6 w-24" />,
      }));
    }

    return data.map((site: any) => {
      return {
        siteId: site.siteId,
        statussiteName: site.siteName,
        totalportfoliocapacity: stripUnits(site.installationCapacity),
        totalenergy: stripUnits(site.sumOfTotalEnergy),
        sumOfTodayEnergy: stripUnits(site.sumOfTodayEnergy),
        sumOfActivePower: stripUnits(site.sumOfActivePower),
        totalGenYr: stripUnits(site.currentYearGen),
        totalGenMonth: stripUnits(site.currentMonthGen),
        inverter: (
          <Badge variant="outline" className="dark:border-gray-600 dark:text-gray-200">
            {`${site.activeInverterCount}/${site.inverterCount}`}
          </Badge>
        ),
        irradiation: stripUnits(site.latestIrradiation),
        performanceRatio: stripUnits(site.performanceRatio),
        cuf: stripUnits(site.cuf),
        siteStatus: site.siteStatus,
        specificYield: site.specificYield ? stripUnits(site.specificYield.toFixed(2)) : "-",
        insolation: stripUnits(site.irradiance),
        co2: stripUnits(site.co2),
        lastUpdatedTimestamp:
          site.lastUpdatedTimestamp &&
          !isNaN(new Date(site.lastUpdatedTimestamp).getTime())
            ? site.lastUpdatedTimestamp.slice(0, 16).replace("T", " ")
            : "-",
      };
    });
  }, [data, isLoading, isFetching]);

  const handleRefresh = async () => {
    await refetch({ throwOnError: true });
  };

  const handleSiteNameClick = (row: any) => {
    console.log(row);
    
    router.navigate({
      to: "/user/siteoverview",
      search: {
        siteName: row.statussiteName?.props?.children ?? "",
        siteId: row.siteId,
      },
    });
  };

  const handleAnalyticsClick = () => {
    router.navigate({ to: "/user/analytics" });
  };
console.log(selectedStatus,'selectedStatus');

 const filteredSites =
  rows && selectedStatus
    ? selectedStatus?.toLowerCase() === null
      ? rows
      : rows.filter(
          (site: any) =>
            site.siteStatus?.toLowerCase() === selectedStatus.toLowerCase()
        )
    : rows;
console.log("Filtered Sites:", filteredSites);
  return (
    <div className="p-4 w-full bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          Quick Insights
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            title="Refresh Table"
            disabled={isFetching}
            className="dark:border-gray-600 dark:text-gray-200"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
          {/* <Button
            variant="outline"
            size="icon"
            onClick={handleAnalyticsClick}
            title="Analytics"
            className="dark:border-gray-600 dark:text-gray-200"
          >
            <BarChart3 className="h-4 w-4" />
          </Button> */}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-hidden bg-white dark:bg-gray-800 rounded-lg p-2">
        <CustomTable
          pageName="Quick Insights"
          headcells={headcells}
          rows={filteredSites}
          labeldata=""
          tablabel="Sites"
          tabsData={[]}
          isdropdown={false}
          functions={{ addFn: () => console.log("Add new site") }}
          customSelectOptions={null}
          access={{ hasCreateAccess: false, hasUpdateAccess: false }}
          onClick={handleSiteNameClick}
          clickableColumn="siteName"
          hide={true}
        />
      </div>
    </div>
  );
}
