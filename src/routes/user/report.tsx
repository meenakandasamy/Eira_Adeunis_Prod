import { createFileRoute } from '@tanstack/react-router'
import Report from '../../components/Report/report'

function RouteComponent() {
  return <Report

  />
}

export const Route = createFileRoute('/user/report')({
  component: RouteComponent,
})

