
import { createFileRoute } from '@tanstack/react-router'
import Customizealert from '../../components/Alert/Customizealert';

function RouteComponent() {
  return <Customizealert  />;
}

export const Route = createFileRoute('/user/CustomizeAlert')({
  component: RouteComponent,
});

