import React, { useEffect } from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { SiteStatusCardPage } from '@/components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from '@/components/maps/PlantMapCard'
import { QuickInsightsTable } from '../user/QuickInsightsTable'
// import { fakeSiteStatus, fakeMapData, fakeInsights } from '@/mocks/fakeDashboardData'

function PublicDashboard() {
  const search = useSearch({ from: '/public/publicDashboard' })
  const token = search?.share
  const queryClient = useQueryClient()

  useEffect(() => {
    // Pre-fill fake data so components can render normally
    queryClient.setQueryData(['siteStatus'], fakeSiteStatus)
    queryClient.setQueryData(['mapData'], fakeMapData)
    queryClient.setQueryData(['quickInsights'], fakeInsights)
  }, [queryClient])

  if (!token) {
    return (
      <div className="p-8 text-center text-red-500 font-bold text-lg">
        ❌ No token provided.  
        Example: <code>?share=fakeToken123</code>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4 text-gray-900 dark:text-gray-100">
      <h1 className="text-2xl font-bold text-center">🌍 Public Dashboard</h1>
      <p className="text-center text-gray-500">
        Viewing shared dashboard (fake data preview)
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
<SiteStatusCardPage selectedId={[{ siteId: 1 }, { siteId: 2 }]} />
        <PlantMapCardPage />
      </div>

      <QuickInsightsTable />
    </div>
  )
}

export const Route = createFileRoute('/public/publicDashboard')({
  validateSearch: (search: Record<string, unknown>) => ({
    share: search.share as string | undefined,
  }),
  component: PublicDashboard,
})
