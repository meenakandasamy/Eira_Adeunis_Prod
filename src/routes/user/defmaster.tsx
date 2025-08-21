
import { createFileRoute } from '@tanstack/react-router'
import Defmaster from '../../components/Defmaster/defmaster';

function RouteComponent() {
  return <Defmaster/>;
}

export const Route = createFileRoute('/user/defmaster')({
  component: RouteComponent,
});