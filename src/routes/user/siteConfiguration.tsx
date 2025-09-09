// import { createFileRoute } from '@tanstack/react-router'
// import SiteConfiguration from '../../components/Site/siteConfiguration'

// function RouteComponent() {
//   return <SiteConfiguration 

//     // session={session}
//   />
// }

// export const Route = createFileRoute('/user/siteConfiguration')({
//   component: RouteComponent,
// })

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {SiteConfiguration} from '../../components/Site/siteConfiguration'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/siteConfiguration')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'siteConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/siteConfiguration',
  });
  return (
    <SiteConfiguration
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}