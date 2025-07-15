import { createFileRoute } from '@tanstack/react-router';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery } from '@/integrations/Services/dashboardService';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export const Route = createFileRoute('/user/QuickInsightsTable')({
  component: QuickInsightsTable,
});

export function QuickInsightsTable() {
  const userId = sessionStorage.getItem('userId') ?? '3';

  const { data = [], isLoading } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Quick Insights</h2>

      <Card className="rounded-xl shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead className="text-center">Site Name</TableHead>
                <TableHead className="text-center">PR (%)</TableHead>
                <TableHead className="text-center">Active Power</TableHead>
                <TableHead className="text-center">Irradiation</TableHead>
                <TableHead className="text-center">Specific Yield</TableHead>
                <TableHead className="text-center">Today Energy</TableHead>
                <TableHead className="text-center">CUF (%)</TableHead>
                <TableHead className="text-center">Inverter</TableHead>
                <TableHead className="text-center">Ambient Temp</TableHead>
                <TableHead className="text-center">Module Temp</TableHead>
                <TableHead className="text-center">Last Updated</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center">
                    <Skeleton className="h-6 w-full" />
                  </TableCell>
                </TableRow>
              ) : (
                data.map((site: any) => (
                  <TableRow key={site.siteId}>
                    <TableCell className="text-center font-medium">{site.siteName}</TableCell>
                    <TableCell className="text-center">{site.performanceRatio}</TableCell>
                    <TableCell className="text-center">{site.sumOfActivePower}</TableCell>
                    <TableCell className="text-center">{site.irradiation}</TableCell>
                    <TableCell className="text-center">{site.specificYield.toFixed(2)}</TableCell>
                    <TableCell className="text-center">{site.sumOfTodayEnergy}</TableCell>
                    <TableCell className="text-center">{site.cuf}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline">{`${site.activeInverterCount}/${site.inverterCount}`}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{site.ambientTemperature}°C</TableCell>
                    <TableCell className="text-center">{site.moduleTemperature}°C</TableCell>
                    <TableCell className="text-center">
                      {new Date(site.lastUpdatedTimestamp).toLocaleString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: '2-digit',
                        month: 'short',
                      })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
