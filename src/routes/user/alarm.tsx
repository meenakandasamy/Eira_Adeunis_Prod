import { createFileRoute } from '@tanstack/react-router';
import AlarmConfiguration from '../../components/alarm/Alarm';


function RouteComponent() {
  return (
    <AlarmConfiguration
      hasCreateAccess={false}
      hasUpdateAccess={false}
    />
  );
}

export const Route = createFileRoute('/user/alarm')({
  component: RouteComponent,
}); 