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
  
  export function QuickInsightsTable({ selectedStatus }: QuickInsightPageProps) {
    console.log(selectedStatus);
    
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
    staleTime: 0, // always fetch fresh data when refetch is called
  });

  const headcells: Array<HeadCell> = [
    { id: "statussiteName", label: "Site", defaultView: true, view: true, filterable: true },
    { id: "totalportfoliocapacity", label: "Portfolio Cap", defaultView: true, view: true, filterable: true },
    { id: "totalenergy", label: "Total Gen", defaultView: true, view: true, filterable: true },
    { id: "sumOfTodayEnergy", label: "Today Gen", defaultView: true, view: true, filterable: true },
    { id: "sumOfActivePower", label: "Active Pwr", defaultView: true, view: true, filterable: true },
    { id: "totalGenYr", label: "Year Gen", defaultView: true, view: true, filterable: true },
    { id: "totalGenMonth", label: "Month Gen", defaultView: true, view: true, filterable: true },
    { id: "inverter", label: "Inverters", defaultView: true, view: true, filterable: true },
    { id: "irradiation", label: "Irrad.", defaultView: true, view: true, filterable: true },
    { id: "performanceRatio", label: "PR (%)", defaultView: true, view: true, filterable: true },
    { id: "cuf", label: "CUF (%)", defaultView: true, view: true, filterable: true },
    { id: "specificYield", label: "Spec. Yield", defaultView: true, view: true, filterable: true },
    { id: "insolation", label: "Insolation", defaultView: true, view: true, filterable: true },
    { id: "co2", label: "CO₂ Avoid", defaultView: true, view: true, filterable: true },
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
      let statusClass = "";
      switch (site.siteStatus?.toLowerCase()) {
        case "active":
          statusClass = "text-green-600 dark:text-green-400 font-semibold";
          break;
        case "offline":
          statusClass = "text-gray-500 dark:text-gray-400 font-semibold";
          break;
        case "warning":
          statusClass = "text-yellow-500 dark:text-yellow-400 font-semibold";
          break;
        case "down":
          statusClass = "text-red-600 dark:text-red-400 font-semibold";
          break;
        default:
          statusClass = "text-muted-foreground dark:text-gray-300";
      }

      return {
        siteId: site.siteId,
        statussiteName: site.siteName,
        totalportfoliocapacity: site.installationCapacity,
        totalenergy: site.sumOfTotalEnergy,
        sumOfTodayEnergy: site.sumOfTodayEnergy,
        sumOfActivePower: site.sumOfActivePower,
        totalGenYr: site.currentYearGen,
        totalGenMonth: site.currentMonthGen,
        inverter: (
          <Badge variant="outline" className="dark:border-gray-600 dark:text-gray-200">
            {`${site.activeInverterCount}/${site.inverterCount}`}
          </Badge>
        ),
        irradiation: site.latestIrradiation,
        performanceRatio: site.performanceRatio,
        cuf: site.cuf,
        siteStatus: site.siteStatus,
        specificYield: site.specificYield?.toFixed(2),
        insolation: site.irradiance,
        co2: site.co2,
        lastUpdatedTimestamp: (() => {
          const date = new Date(site.lastUpdatedTimestamp);
          const yy = date.getFullYear().toString().slice(-2);
          const mm = String(date.getMonth() + 1).padStart(2, "0");
          const dd = String(date.getDate()).padStart(2, "0");
          const hh = String(date.getHours()).padStart(2, "0");
          const min = String(date.getMinutes()).padStart(2, "0");
          return `${yy}-${mm}-${dd} ${hh}:${min}`;
        })(),
      };
    });
  }, [data, isLoading, isFetching]);

  const handleRefresh = async () => {
    await refetch({ throwOnError: true });
  };

  const handleSiteNameClick = (row: any) => {
    router.navigate({
      to: "/user/siteoverview",
      search: {
        siteName: row.siteName?.props?.children ?? "",
        siteId: row.siteId,
      },
    });
  };

  const handleAnalyticsClick = () => {
    router.navigate({ to: "/user/analytics" });
  };
  const filteredSites = selectedStatus
      ? rows.filter(
          (site: any) =>
            site.siteStatus?.toLowerCase() === selectedStatus.toLowerCase()
        )
      : rows;
      console.log(filteredSites, 'Filtered Sites');
      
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
          <Button
            variant="outline"
            size="icon"
            onClick={handleAnalyticsClick}
            title="Analytics"
            className="dark:border-gray-600 dark:text-gray-200"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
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