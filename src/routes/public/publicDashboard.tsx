import React, { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { SiteStatusCardPage } from '@/components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from '@/components/maps/PlantMapCard'
import { QuickInsightsTable } from '../user/QuickInsightsTable'

export const Route = createFileRoute('/public/publicDashboard')({
  component: PublicDashboard,
})

export default function PublicDashboard() {
  // ✅ Local UI state only (no backend)
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<any>([])

  return (
    <div className="p-4 space-y-6 text-gray-900 dark:text-gray-100">
      {/* Page Header */}
      {/* <div className="text-center">
        <h1 className="text-2xl font-bold">🌍 Public Dashboard</h1>
        <p className="text-gray-500">Static demo — no API data loaded</p>
      </div> */}

      {/* Dashboard Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ✅ Site Status Card (placeholder data) */}
        <div className="w-full h-full">
          <div className="h-full bg-white dark:bg-gray-900 rounded-xl shadow p-4">
            <SiteStatusCardPage
              selectStatus={selectedStatus}
              onSelectStatusChange={setSelectedStatus}
              selectedId={[{ siteId: 1 }, { siteId: 2 }]} // fake site list
            />
          </div>
        </div>

        {/* ✅ Map Card */}
        <div className="w-full h-full">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-1 h-full min-h-[300px]">
            <PlantMapCardPage selectedStatus={selectedStatus} />
          </div>
        </div>
      </div>

      {/* ✅ Quick Insights Table */}
      <div className="w-full bg-white dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable
          selectedStatus={selectedStatus}
          setSelectedId={setSelectedId}
        />
      </div>

     
    </div>
  )
}
