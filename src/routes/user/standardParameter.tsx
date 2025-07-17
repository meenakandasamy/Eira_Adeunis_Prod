import { createFileRoute } from '@tanstack/react-router'
import Standardparameter from '../../components/Standardparameter/standardparameter'

function RouteComponent() {
  return <Standardparameter 

    // session={session}
  />
}

export const Route = createFileRoute('/user/standardParameter')({
  component: RouteComponent,
})