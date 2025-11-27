import { createFileRoute } from '@tanstack/react-router'
import HandleGenerateURL from '../../components/handleGenerateURL/handleGenerateURL'

function RouteComponent() {
  return <HandleGenerateURL />
}

export const Route = createFileRoute('/user/handleGenerateURL')({
  component: RouteComponent,
})
