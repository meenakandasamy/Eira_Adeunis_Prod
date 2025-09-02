import { createFileRoute } from '@tanstack/react-router'
import React, { useEffect } from 'react'
import { SiteStatusCardPage } from '../../components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from './PlantMapCard'
import { QuickInsightsTable } from './QuickInsightsTable'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/user/home')({
  component: HomePage,
})

function HomePage() {
  const queryClient = useQueryClient()

  useEffect(() => {
    // Set interval for every 5 minutes (300,000 ms)
    const interval = setInterval(() => {
      console.log('⏳ Auto refreshing data...')

      // Invalidate all queries → React Query will refetch fresh data
      queryClient.invalidateQueries()

      // If you want to target specific queries, do something like:
      // queryClient.invalidateQueries({ queryKey: ['siteStatus'] })
      // queryClient.invalidateQueries({ queryKey: ['plantMap'] })
      // queryClient.invalidateQueries({ queryKey: ['quickInsights'] })

    }, 300000) // 5 minutes

    return () => clearInterval(interval) // Cleanup
  }, [queryClient])

  return (
    <div className="p-2 space-y-4 text-gray-900 dark:text-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Site Status Card */}
        <div className="w-full h-full">
          <div className="h-full bg-white dark:bg-gray-900 rounded-xl shadow p-4">
            <SiteStatusCardPage />
          </div>
        </div>

        {/* Plant Map Card */}
        <div className="w-full h-full">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-1 h-full min-h-[300px]">
            <PlantMapCardPage />
          </div>
        </div>
      </div>

      {/* Quick Insights Table */}
      <div className="w-full bg-white dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable />
      </div>
    </div>
  )
}
