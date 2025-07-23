import { createFileRoute } from '@tanstack/react-router'
import Manufacture from '../../components/manufacture/Manufacture'
function RouteComponent() {
  return <Manufacture />
}

export const Route = createFileRoute('/user/manufacture')({
  component: RouteComponent,
})
