// import { createFileRoute } from '@tanstack/react-router'
// import Standardparameter from '../../components/Standardparameter/standardparameter'

// function RouteComponent() {
//   return <Standardparameter 

//     // session={session}
//   />
// }

// export const Route = createFileRoute('/user/standardParameter')({
//   component: RouteComponent,
// })


import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {Standardparameter} from '../../components/Standardparameter/standardparameter'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/standardParameter')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'standardParameter');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/standardParameter',
  });
  return (
    <Standardparameter
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

