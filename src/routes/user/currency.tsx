import { createFileRoute, useRouteContext } from '@tanstack/react-router'
import Currency from '../../components/currency/currency'

export const Route = createFileRoute('/user/currency')({
  component: RouteComponent,
})

function RouteComponent() {
  // You can still pass session if needed

  return <Currency  hasCreateAccess={true} hasUpdateAccess={true} />
}
