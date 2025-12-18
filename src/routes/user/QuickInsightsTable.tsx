import { createFileRoute, useRouter } from "@tanstack/react-router";
import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  dashboardService,
  SiteQuery,
} from "@/integrations/Services/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomTable } from "@/components/table/customTable";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export const Route = createFileRoute("/user/QuickInsightsTable")({
  component: QuickInsightsTable,
});

interface QuickInsightPageProps {
  selectedStatus: string | null;
  setSelectedId: any;
}

const stripUnits = (val: any) => {
  if (val === null || val === undefined) return "-";
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const num = val.match(/[\d.]+/g);
    return num ? num.join("") : val;
  }
  return val;
};

// 🔹 Helper to get text color class based on site status
const getStatusColor = (status?: string) => {
  switch (status?.toLowerCase()) {
    case "active":
      return "text-green-600";
    case "down":
      return "text-red-600";
    case "warning":
      return "text-yellow-500";
    case "offline":
      return "text-gray-500";
    default:
      return "text-gray-700";
  }
};

export function QuickInsightsTable({
  selectedStatus,
  setSelectedId,
}: QuickInsightPageProps) {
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

  setSelectedId(data);

  const headcells: Array<HeadCell> = [
    { id: "statussiteName", label: "Site", defaultView: true, view: true, filterable: true },
    { id: "totalportfoliocapacity", label: "Portfolio Cap (kW)", defaultView: true, view: true, filterable: true },
    { id: "totalenergy", label: "Total Gen (MWh)", defaultView: true, view: true, filterable: true },
    { id: "sumOfTodayEnergy", label: "Today Gen (kWh)", defaultView: true, view: true, filterable: true },
    { id: "sumOfActivePower", label: "Active Pwr (kW)", defaultView: true, view: true, filterable: true },
    { id: "totalGenYr", label: "Year Gen (MWh)", defaultView: true, view: true, filterable: true },
    { id: "totalGenMonth", label: "Month Gen (MWh)", defaultView: true, view: true, filterable: true },
    { id: "inverter", label: "Inverters", defaultView: true, view: true, filterable: true },
    { id: "performanceRatio", label: "PR (%)", defaultView: true, view: true, filterable: true },
    { id: "cuf", label: "CUF (%)", defaultView: true, view: true, filterable: true },
    { id: "specificYield", label: "Spec. Yield", defaultView: true, view: true, filterable: true },
    { id: "insolation", label: "Insolation (kWh/m²)", defaultView: true, view: true, filterable: true },
    { id: "co2", label: "CO₂ Avoid (T)", defaultView: true, view: true, filterable: true },
    { id: "currentMonthRev", label: "Revenue Generation (k€)", defaultView: true, view: true, filterable: true },
    { id: "lastUpdatedTimestamp", label: "Last Updated", defaultView: true, view: true, filterable: true },
  ];
const formatRevenue = (val: any) => {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return (Number(val) / 1000).toFixed(2); // divide by 1000 & round to 2 decimals
};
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

    // ✅ Map + sort by latest updated first
    const sortedData = data
      .map((site: any) => {
        return {
          siteId: site.siteId,
          statussiteName:site.siteName,
          totalportfoliocapacity: stripUnits(site.installationCapacity),
          totalenergy: stripUnits(site.sumOfTotalEnergy),
          sumOfTodayEnergy: stripUnits(site.sumOfTodayEnergy),
          sumOfActivePower: stripUnits(site.sumOfActivePower),
          totalGenYr: stripUnits(site.currentYearGen),
          totalGenMonth: stripUnits(site.currentMonthGen),
          inverter: `${site.activeInverterCount}/${site.inverterCount}`,
          irradiation: stripUnits(site.latestIrradiation),
          performanceRatio: stripUnits(site.performanceRatio),
          cuf: stripUnits(site.cuf),
          siteStatus: site.siteStatus,
          specificYield:
            site.specificYield != null
              ? stripUnits(site.specificYield.toFixed(2))
              : "-",
          insolation:
            site.irradiation != null
              ? stripUnits(site.irradiation).toFixed(2)
              : "-",
          co2: stripUnits(site.co2),
currentMonthRev: formatRevenue(stripUnits(site.currentMonthRev)),
          lastUpdatedTimestamp:
            site.lastUpdatedTimestamp &&
            !isNaN(new Date(site.lastUpdatedTimestamp).getTime())
              ? site.lastUpdatedTimestamp.slice(0, 16).replace("T", " ")
              : "-",
        };
      })
.sort((a: any, b: any) => {
          const dateA = new Date(a.lastUpdatedTimestamp).getTime() || 0;
        const dateB = new Date(b.lastUpdatedTimestamp).getTime() || 0;
        return dateB - dateA; // 🔹 Descending (newest first)
      });

    return sortedData;
  }, [data, isLoading, isFetching]);

  const handleRefresh = async () => {
    await refetch({ throwOnError: true });
  };


  const handleSiteNameClick = (row: any) => {
    console.log(row);
    localStorage.setItem("selectedSiteId", row.siteId.toString());
    localStorage.setItem("selectedSiteName", row.statussiteName);
    router.navigate({
      to: "/user/siteoverview",
      search: {
        siteName: row.statussiteName?.props?.children ?? "",
        siteId: row.siteId,
      },
    });
  };

  const filteredSites =
    rows && selectedStatus
      ? selectedStatus?.toLowerCase() === null
        ? rows
        : rows.filter(
            (site: any) =>
              site.siteStatus?.toLowerCase() === selectedStatus.toLowerCase()
          )
      : rows;

  console.log(
    "🧩 Site IDs rendered in QuickInsightsTable:",
    rows.map((r: any) => r.siteId)
  );

  return (
    <div className="p-4 w-full bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg shadow-sm">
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
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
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
