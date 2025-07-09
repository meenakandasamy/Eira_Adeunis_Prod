import { createFileRoute } from '@tanstack/react-router'
import CustomerConfiguration from '../../components/Customer/customerConfiguration'

function RouteComponent() {
  return <CustomerConfiguration   hasCreateAccess={false} hasUpdateAccess={true} />
}

export const Route = createFileRoute('/user/customerConfiguration')({
  component: RouteComponent,
})
