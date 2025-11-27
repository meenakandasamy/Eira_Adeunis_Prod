// import { createFileRoute } from '@tanstack/react-router'
// import StatusConfiguration from '../../components/Status/StatusConfiguration'

// function RouteComponent() {
//   return <StatusConfiguration 

//   />
// }

// export const Route = createFileRoute('/user/statusConfiguration')({
//   component: RouteComponent,
// })


import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {StatusConfiguration} from '../../components/Status/StatusConfiguration'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/statusConfiguration')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'statusConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/statusConfiguration',
  });
  return (
    <StatusConfiguration
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

