import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from 'react'
import type { HeadCell, Row, Tab } from '@/types/table'
import { useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from "@/components/table/customTable";
import { Button } from "@/components/ui/button";
import { RefreshCw, BarChart3 } from "lucide-react";
import { toast } from 'sonner'
import Loader from '@/utils/common/components/loader'

import {
 SiteQuery,
dashboardService

} from '@/integrations/Services/dashboardService';
export function QuickInsightsTable() {
  const userId = sessionStorage.getItem("userId") ;
  const router = useRouter();
 const [sitedata, setSiteValue] = useState<Array<Row>>([])
console.log(sitedata);
   const StateCallQuery = 
   [
      {
        queryKey: SiteQuery.GET_SITE_LIST_MAP,
        api: dashboardService.FetchMapSiteListByUserId,
        setState: setSiteValue,
        id: userId,
      },
    ]
 
   const { isLoading, isError } =useQueriesFnWithId( StateCallQuery )

  const headcells: Array<HeadCell> = [
    { id: "siteName", label: "Site Name", defaultView: true, view: true, filterable: true },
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


  const handleRefresh = async () => {
    // await refetch({ throwOnError: true });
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

  return (
    <div className="p-4 w-full   dark:text-gray-100 rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          Quick Insights
        </h2>
        {/* <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            title="Refresh Table"
            disabled={isLoading}
            className="dark:border-gray-600 dark:text-gray-200"
          >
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
        </div> */}
      </div>

      <div className="overflow-x-hidden  dark:bg-gray-800 rounded-lg p-2">
         {/* {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load products!')
      ) : ( */}
        <CustomTable
          pageName="Quick Insights"
          headcells={headcells}
          rows={sitedata}
          labeldata=""
          tablabel="Sites"
          tabsData={[]}
          isdropdown={false}
          functions={{ addFn: () => console.log("Add new site") }}
          customSelectOptions={[]}
          access={{ hasCreateAccess: false, hasUpdateAccess: false }}
          onClick={handleSiteNameClick}
          clickableColumn="siteName"
          // hide={true}
        />
        {/* )} */}
      </div>
    </div>
  );
}
