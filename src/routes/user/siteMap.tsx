import { createFileRoute } from '@tanstack/react-router'
import SiteMap from '../../components/Site/siteMap'

function RouteComponent() {
  return <SiteMap 

    // session={session}
  />
}

export const Route = createFileRoute('/user/siteMap')({
  component: RouteComponent,
})