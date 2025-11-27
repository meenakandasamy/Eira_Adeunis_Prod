// import { createFileRoute } from '@tanstack/react-router'
// import Manufacture from '../../components/manufacture/Manufacture'
// function RouteComponent() {
//   return <Manufacture />
// }

// export const Route = createFileRoute('/user/manufacture')({
//   component: RouteComponent,
// })

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {Manufacture} from '../../components/manufacture/Manufacture'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/manufacture')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'equipmentList');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/manufacture',
  });
  return (
    <Manufacture
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

