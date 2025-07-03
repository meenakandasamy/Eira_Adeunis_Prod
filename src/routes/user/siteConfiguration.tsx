import { createFileRoute } from '@tanstack/react-router'
import SiteConfiguration from '../../components/Site/siteConfiguration'

function RouteComponent() {
  return <SiteConfiguration 
  hasCreateAccess={true} hasUpdateAccess={true}
  />
}

export const Route = createFileRoute('/user/siteConfiguration')({
  component: RouteComponent,
})