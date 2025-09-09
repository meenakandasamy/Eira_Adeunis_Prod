import { createFileRoute } from '@tanstack/react-router'
import Alarm from '@/components/alarm/Alarm'
function RouteComponent() {
  return <Alarm hasCreateAccess={true} hasUpdateAccess={true}/>
}

export const Route = createFileRoute('/user/alarm')({
  component: RouteComponent,
})

