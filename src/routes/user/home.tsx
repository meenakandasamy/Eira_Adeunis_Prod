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
  const [selectedStatus, setSelectedStatus] = React.useState<string | null>(null) // 👈 Lifted here
  console.log(selectedStatus, "selectedStatuss");

  const [SelectedId, setSelectedId] = React.useState<any>([]) // 👈 Lifted here

console.log(SelectedId,"SelectedId");
  useEffect(() => {
    const token = sessionStorage.getItem('jwtToken')
    if (!token) {
      navigate({ to: '/login' })
    }
  }, [navigate])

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
console.log(selectedStatus,"selectedStatus");

  return (
    <div className="p-2 space-y-4 text-gray-900 dark:text-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full h-full">
          <div className="h-full bg-white dark:bg-gray-900 rounded-xl shadow p-4">
            {/* 👇 Pass setter */}
            <SiteStatusCardPage selectStatus={selectedStatus}
              onSelectStatusChange={setSelectedStatus}
              selectedId={SelectedId} />
          </div>
        </div>

        {/* Plant Map Card */}
        <div className="w-full h-full">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-1 h-full min-h-[300px]">
            {/* 👇 Pass selected value */}
            <PlantMapCardPage selectedStatus={selectedStatus} />
          </div>
        </div>
      </div>

      {/* Quick Insights Table */}
      <div className="w-full dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable selectedStatus={selectedStatus} setSelectedId={setSelectedId}/>
      </div>
    </div>
  )
}

