import { createFileRoute, useNavigate } from '@tanstack/react-router'
import React, { useEffect } from 'react'
import { SiteStatusCardPage } from '../../components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from '../../components/maps/PlantMapCard'
import { QuickInsightsTable } from './QuickInsightsTable'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/user/home')({
  component: HomePage,
})

export default function HomePage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [selectedStatus, setSelectedStatus] = React.useState<string | null>(null)
  const [SelectedId, setSelectedId] = React.useState<any>([])
  const [mapRefreshKey, setMapRefreshKey] = React.useState(0) // 👈 add this

  // ✅ Redirect if not logged in
  useEffect(() => {
    const token = sessionStorage.getItem('jwtToken')
    if (!token) {
      navigate({ to: '/login' })
    }
  }, [navigate])

  // ✅ Auto refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('⏳ Auto refreshing data...')
      queryClient.invalidateQueries()
    }, 300000)
    return () => clearInterval(interval)
  }, [queryClient])

  // ✅ Logout function
  const handleLogout = () => {
    sessionStorage.clear()
    navigate({ to: '/login' })
  }

  // ✅ Handle SiteStatus change
  const handleStatusChange = (status: string | null) => {
    console.log('Selected status:', status)
    setSelectedStatus(status)

    if (status === null) {
      // 👇 When "Total Sites" is clicked
      refreshMap()
    }
  }

  // ✅ Refresh Map Logic
  const refreshMap = () => {
    console.log('🔄 Visually refreshing map — showing all sites')

    // Re-fetch map data (optional if you want API refresh)
    queryClient.invalidateQueries(['mapData'])

    // 👇 Force map component to re-render visually
    setMapRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="p-2 space-y-4 text-gray-900 dark:text-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full h-full">
          <div className="h-full bg-white dark:bg-gray-900 rounded-xl shadow p-4">
            <SiteStatusCardPage
              selectStatus={selectedStatus}
              onSelectStatusChange={handleStatusChange}
              selectedId={SelectedId}
            />
          </div>
        </div>

        {/* 🌍 Map Section */}
        <div className="w-full h-full">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-1 h-full min-h-[300px]">
            {/* 👇 Use refresh key here */}
            <PlantMapCardPage key={mapRefreshKey} selectedStatus={selectedStatus} />
          </div>
        </div>
      </div>

      {/* 📊 Quick Insights Table */}
      <div className="w-full dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable selectedStatus={selectedStatus} setSelectedId={setSelectedId} />
      </div>
    </div>
  )
}
