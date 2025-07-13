import { createFileRoute } from '@tanstack/react-router'
import SiteConfiguration from '../../components/Site/siteoverview'

function RouteComponent() {
  return <SiteConfiguration 

    // session={session}
  />
}

export const Route = createFileRoute('/user/siteoverview')({
  component: RouteComponent,
})