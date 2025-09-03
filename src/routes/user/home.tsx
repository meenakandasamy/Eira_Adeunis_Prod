import { createFileRoute, useNavigate } from '@tanstack/react-router'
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
  const navigate = useNavigate()

  // ✅ Protect page: check if user is logged in
  useEffect(() => {
  const token = sessionStorage.getItem('jwtToken') // match login storage
  if (!token) {
    navigate({ to: '/login' })
  }
}, [navigate])

  // ✅ Auto-refresh logic
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('⏳ Auto refreshing data...')
      queryClient.invalidateQueries()
    }, 300000) // 5 minutes

    return () => clearInterval(interval)
  }, [queryClient])

  // ✅ Logout function
  const handleLogout = () => {
    sessionStorage.clear()
    navigate({ to: '/login' })
  }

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
