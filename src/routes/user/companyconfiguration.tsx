// import { createFileRoute } from '@tanstack/react-router'

// export const Route = createFileRoute('/user/companyconfiguration')({
//   component: RouteComponent,
// })

// function RouteComponent() {
//   return <div>Hello "/user/companyconfiguration"!</div>
// }

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import {CustomerConfiguration}  from '../../components/Company/companyConfiguration'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/companyconfiguration')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'customerConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/companyconfiguration',
  });
  return (
    <CustomerConfiguration
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}