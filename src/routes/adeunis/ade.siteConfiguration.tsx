import { createFileRoute } from '@tanstack/react-router'
import SiteConfiguration from '../../components/Site/siteConfiguration'

function RouteComponent() {
  return <SiteConfiguration />
}

export const Route = createFileRoute('/adeunis/ade/siteConfiguration')({
  component: RouteComponent,
})