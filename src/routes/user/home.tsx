import { createFileRoute } from '@tanstack/react-router'
import { SiteStatusCardPage } from '../../components/dashboard/SiteStatusCardPage'
import { PlantMapCardPage } from './PlantMapCard'
import { QuickInsightsTable } from './QuickInsightsTable'

export const Route = createFileRoute('/user/home')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="p-2 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full h-full">
          <div className="h-full bg-white rounded-xl shadow p-4">
            <SiteStatusCardPage />
          </div>
        </div>

        <div className="w-full h-full">
          <div className="h-full bg-white rounded-xl shadow p-1 min-h-[300px]">
            <PlantMapCardPage />
          </div>
        </div>
      </div>

      <div className="w-full bg-white rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable />
      </div>
    </div>
  )
}