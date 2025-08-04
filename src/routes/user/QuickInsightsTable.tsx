import { createFileRoute } from '@tanstack/react-router';
import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery,FetchGlobalSiteDetails,DashboardQuery } from '@/integrations/Services/dashboardService';
import { Skeleton } from '@/components/ui/skeleton';
import { CustomTable } from '@/components/table/customTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, BarChart3 } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';

export const Route = createFileRoute('/user/QuickInsightsTable')({
  component: QuickInsightsTable,
});

export function QuickInsightsTable() {
  const userId = sessionStorage.getItem('userId') ?? '3';
  const [tableKey, setTableKey] = useState(0);
  const router = useRouter();

  const { data = [], isLoading, refetch } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

  const headcells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'totalportfoliocapacity', label: 'Total Portfolio Capacity', defaultView: true, view: true, filterable: true },
    { id: 'totalenergy', label: 'Total Generation', defaultView: true, view: true, filterable: true },
     { id: 'sumOfTodayEnergy', label: 'Today Generation', defaultView: true, view: true, filterable: true },
     { id: 'sumOfActivePower', label: 'Active Power', defaultView: true, view: true, filterable: true },
     { id: 'totalGenYr', label: 'Total Generation Current Year', defaultView: true, view: true, filterable: true },
     { id: 'totalGenMonth', label: 'Total Generation Current Month', defaultView: true, view: true, filterable: true },
     { id: 'inverter', label: 'Inverter', defaultView: true, view: true, filterable: true },
      { id: 'irradiation', label: 'Irradiation', defaultView: true, view: true, filterable: true },
    { id: 'performanceRatio', label: 'PR (%)', defaultView: true, view: true, filterable: true },
    { id: 'cuf', label: 'CUF (%)', defaultView: true, view: true, filterable: true },
   
    { id: 'specificYield', label: 'Specific Yield', defaultView: true, view: true, filterable: true },
    { id: 'insolation', label: 'Insolation', defaultView: true, view: true, filterable: true },
    { id: 'co2', label: 'Co2 Avoidance', defaultView: true, view: true, filterable: true },
    
   
    { id: 'lastUpdatedTimestamp', label: 'Last Updated', defaultView: true, view: true, filterable: true },
  ];
  const rows = useMemo(() => {
    if (isLoading) {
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
      let statusClass = '';

      switch (site.siteStatus?.toLowerCase()) {
        case 'active':
          statusClass = 'text-green-600 font-semibold';
          break;
        case 'offline':
          statusClass = 'text-gray-500 font-semibold';
          break;
        case 'warning':
          statusClass = 'text-yellow-500 font-semibold';
          break;
        case 'down':
          statusClass = 'text-red-600 font-semibold';
          break;
        default:
          statusClass = 'text-muted-foreground';
      }

      return {
        siteId: site.siteId,
        siteName: <span className={statusClass}>{site.siteName}</span>,
        totalportfoliocapacity: site.installationCapacity,
        totalenergy: site.sumOfTotalEnergy,
        sumOfTodayEnergy: site.sumOfTodayEnergy,
        sumOfActivePower: site.sumOfActivePower,
        totalGenYr: site.currentYearGen,
        totalGenMonth: site.currentMonthGen,
         inverter: (
          <Badge variant="outline">{`${site.activeInverterCount}/${site.inverterCount}`}</Badge>
        ),
        irradiation: site.latestIrradiation,
        performanceRatio: site.performanceRatio,
        cuf: site.cuf,
        specificYield: site.specificYield?.toFixed(2),
        insolation: site.irradiance,
        co2: site.co2,
       
       
       lastUpdatedTimestamp: (() => {
  const date = new Date(site.lastUpdatedTimestamp);
  const yy = date.getFullYear().toString().slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yy} - ${mm}-${dd} ${hh}:${min}`;
})(),

      };
    });
  }, [data, isLoading]);

  const handleRefresh = async () => {
    setTableKey((prev) => prev + 1);
    await refetch();
  };

  const handleSiteNameClick = (row: any) => {
    router.navigate({
      to: '/user/siteoverview',
      search: {
        siteName: row.siteName?.props?.children ?? '',
        siteId: row.siteId,
      },
    });
  };

  const tabs: Array<any> = [];

  return (
    <div className="p-4">
      {/* Header */}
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
        key={tableKey}
        pageName="Quick Insights"
        headcells={headcells}
        rows={rows}
        labeldata=""
        tablabel="Sites"
        tabsData={tabs}
        isdropdown={false}
        functions={{ addFn: () => console.log('Add new site') }}
        customSelectOptions={null}
        access={{ hasCreateAccess: false, hasUpdateAccess: false }}
        onClick={handleSiteNameClick}
        clickableColumn="siteName"
        hide={true}
      />
    </div>
  );
}
