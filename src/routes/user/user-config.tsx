import { createFileRoute } from '@tanstack/react-router'
import UserConfiguration from '../../components/UserConfig/userConfiguration'

function RouteComponent() {
  return <UserConfiguration
  // hasCreateAccess={true} hasUpdateAccess={true}
  />
}

export const Route = createFileRoute('/user/user-config')({
  component: RouteComponent,
})
