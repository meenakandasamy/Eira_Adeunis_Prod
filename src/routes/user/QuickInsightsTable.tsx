import { createFileRoute } from '@tanstack/react-router';
import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery } from '@/integrations/Services/dashboardService';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CustomTable } from '@/components/table/customTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, BarChart3 } from 'lucide-react';
import { useRouter } from '@tanstack/react-router'
export const Route = createFileRoute('/user/QuickInsightsTable')({
  component: QuickInsightsTable,
});

export function QuickInsightsTable() {
  const userId = sessionStorage.getItem('userId') ?? '3';

  // ✅ Key for forcing table re-render
  const [tableKey, setTableKey] = useState(0);

  const { data = [], isLoading, refetch } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });
const router = useRouter()

  // ✅ Table columns
  const headcells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'performanceRatio', label: 'PR (%)', defaultView: true, view: true, filterable: true },
    { id: 'sumOfActivePower', label: 'Active Power', defaultView: true, view: true, filterable: true },
    { id: 'irradiation', label: 'Irradiation', defaultView: true, view: true, filterable: true },
    { id: 'specificYield', label: 'Specific Yield', defaultView: true, view: true, filterable: true },
    { id: 'sumOfTodayEnergy', label: 'Today Energy', defaultView: true, view: true, filterable: true },
    { id: 'cuf', label: 'CUF (%)', defaultView: true, view: true, filterable: true },
    { id: 'inverter', label: 'Inverter', defaultView: true, view: true, filterable: true },
    { id: 'ambientTemperature', label: 'Ambient Temp', defaultView: true, view: true, filterable: true },
    { id: 'moduleTemperature', label: 'Module Temp', defaultView: true, view: true, filterable: true },
    { id: 'lastUpdatedTimestamp', label: 'Last Updated', defaultView: true, view: true, filterable: true },
  ];

  // ✅ Prepare rows (Skeleton when loading)
  // const rows = useMemo(() => {
  //   if (isLoading) {
  //     return Array.from({ length: 10 }).map(() => ({
  //       siteName: <Skeleton className="h-6 w-24" />,
  //       performanceRatio: <Skeleton className="h-6 w-16" />,
  //       sumOfActivePower: <Skeleton className="h-6 w-16" />,
  //       irradiation: <Skeleton className="h-6 w-16" />,
  //       specificYield: <Skeleton className="h-6 w-16" />,
  //       sumOfTodayEnergy: <Skeleton className="h-6 w-16" />,
  //       cuf: <Skeleton className="h-6 w-16" />,
  //       inverter: <Skeleton className="h-6 w-16" />,
  //       ambientTemperature: <Skeleton className="h-6 w-16" />,
  //       moduleTemperature: <Skeleton className="h-6 w-16" />,
  //       lastUpdatedTimestamp: <Skeleton className="h-6 w-24" />,
  //     }));
  //   }

  //   return data.map((site: any) => ({
  //     siteName: site.siteName,
  //     performanceRatio: site.performanceRatio,
  //     sumOfActivePower: site.sumOfActivePower,
  //     irradiation: site.irradiation,
  //     specificYield: site.specificYield?.toFixed(2),
  //     sumOfTodayEnergy: site.sumOfTodayEnergy,
  //     cuf: site.cuf,
  //     inverter: (
  //       <Badge variant="outline">{`${site.activeInverterCount}/${site.inverterCount}`}</Badge>
  //     ),
  //     ambientTemperature: `${site.ambientTemperature}°C`,
  //     moduleTemperature: `${site.moduleTemperature}°C`,
  //     lastUpdatedTimestamp: new Date(site.lastUpdatedTimestamp).toLocaleString('en-IN', {
  //       hour: '2-digit',
  //       minute: '2-digit',
  //       day: '2-digit',
  //       month: 'short',
  //     }),
  //   }));
  // }, [data, isLoading]);

  // ✅ Full refresh handler
  const handleRefresh = async () => {
    setTableKey((prev) => prev + 1); // Force re-render
    await refetch(); // Fetch new data
  };
  
  
    const handleSiteNameClick = (row: Row) => {
      console.log(row);
      
      console.log(row.siteId,row?.siteName);
      
    router.navigate({
      to: '/user/siteoverview',
      search: {
        siteName: row.siteName,
        siteId: row.siteId // Pass only what's needed
      },
    });
  };

     const tabs:Array<any>=[
  
    
      ]
  return (
    <div className="p-4">
      {/* Header with refresh + analytics buttons */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Quick Insights</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handleRefresh} title="Refresh Table">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => console.log('Analytics')} title="Analytics">
            <BarChart3 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Table */}
          <CustomTable
            key={tableKey} // ✅ Forces full table reload
            pageName="Quick Insights"
            headcells={headcells}
            rows={data}
            labeldata=""
            tablabel="Sites"
               tabsData={tabs}
            isdropdown={false}
            functions={{
              addFn: () => console.log('Add new site'),
            }}
            customSelectOptions={null}
            access={{ hasCreateAccess: false, hasUpdateAccess: false }}
             onClick={handleSiteNameClick}
          clickableColumn="siteName"
            hide={true}
          />
    </div>
  );
}
