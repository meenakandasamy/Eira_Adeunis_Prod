// import { createFileRoute } from '@tanstack/react-router'
// import UserRole from '../../components/Userrole/role'

// function RouteComponent() {
//   return <UserRole/>
// }

// export const Route = createFileRoute('/user/userRole')({
//   component: RouteComponent,
// })



import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import UserRole from '../../components/Userrole/role'

import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/userRole')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'userRoleConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/userRole',
  });
  return (
    <UserRole
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}