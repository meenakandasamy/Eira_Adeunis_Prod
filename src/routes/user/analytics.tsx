import { createFileRoute } from '@tanstack/react-router'
import { Analytics } from '@/components/analytics/Analytics'
function RouteComponent() {
  return <Analytics />
}

export const Route = createFileRoute('/user/analytics')({
  component: RouteComponent,
})
