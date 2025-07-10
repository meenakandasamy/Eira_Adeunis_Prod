import { createFileRoute } from '@tanstack/react-router'
import StatusConfiguration from '../../components/Status/StatusConfiguration'

function RouteComponent() {
  return <StatusConfiguration 

  />
}

export const Route = createFileRoute('/user/statusConfiguration')({
  component: RouteComponent,
})

