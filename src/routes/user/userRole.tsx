import { createFileRoute } from '@tanstack/react-router'
import UserRole from '../../components/Userrole/role'

function RouteComponent() {
  return <UserRole/>
}

export const Route = createFileRoute('/user/userRole')({
  component: RouteComponent,
})