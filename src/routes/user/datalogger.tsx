
import { createFileRoute } from '@tanstack/react-router'
import Datalogger from '../../components/Datalogger/Dalogger';

function RouteComponent() {
  return <Datalogger  />;
}

export const Route = createFileRoute('/user/datalogger')({
  component: RouteComponent,
});