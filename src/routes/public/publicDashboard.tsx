import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { SiteStatusCardPage } from '@/components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from '../../components/maps/PlantMapCard'
import { QuickInsightsTable } from '../user/QuickInsightsTable'

function PublicDashboard() {
  const queryClient = useQueryClient()

  useEffect(() => {
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => {
      console.log('⏳ Auto refreshing data...')
      queryClient.invalidateQueries()
    }, 300000) // 5 minutes

    return () => clearInterval(interval)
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
      <div className="w-full  dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable />
      </div>
    </div>
  )
}

export const Route = createFileRoute('/public/publicDashboard')({
  component: PublicDashboard,
})
