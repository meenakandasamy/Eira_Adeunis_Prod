import { createFileRoute } from '@tanstack/react-router'
import CustomerConfiguration from '../../components/Customer/customerConfiguration'

function RouteComponent() {
  return <CustomerConfiguration />
}

export const Route = createFileRoute('/user/customerConfiguration')({
  component: RouteComponent,
})
