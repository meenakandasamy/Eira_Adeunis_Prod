// import { createFileRoute } from '@tanstack/react-router'
// import HandleGenerateURL from '../../components/handleGenerateURL/handleGenerateURL'

// function RouteComponent() {
//   return <HandleGenerateURL />
// }

// export const Route = createFileRoute('/user/handleGenerateURL')({
//   component: RouteComponent,
// })
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import HandleGenerateURL from '../../components/handleGenerateURL/handleGenerateURL'

import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/handleGenerateURL')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'dashboardUrl');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/handleGenerateURL',
  });
  return (
    <HandleGenerateURL/>
  );
}