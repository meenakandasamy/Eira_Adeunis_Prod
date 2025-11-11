
// function RouteComponent() {
//   return <Alarm hasCreateAccess={true} hasUpdateAccess={true}/>
// }

// export const Route = createFileRoute('/user/alarm')({
//   component: RouteComponent,
// })

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import Alarm from '@/components/alarm/Alarm'
 import {Customizealert }from '../../components/Alert/Customizealert';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/alarm')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'alarms');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/alarm',
  });
  return (
    // <Customizealert
    //   hasCreateAccess={hasCreateAccess}
    //   hasUpdateAccess={hasUpdateAccess}
    //   session={session}
    // />
    <Alarm hasCreateAccess={true} hasUpdateAccess={true} session={session}/>
  );
}


