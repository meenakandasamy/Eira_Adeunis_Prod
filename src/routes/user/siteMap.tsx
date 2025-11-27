// import { createFileRoute } from '@tanstack/react-router'
// import SiteMap from '../../components/Site/siteMap'

// function RouteComponent() {
//   return <SiteMap 

//     // session={session}
//   />
// }

// export const Route = createFileRoute('/user/siteMap')({
//   component: RouteComponent,
// })

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import {Sitemap} from '../../components/Site/siteMap'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/siteMap')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'userSiteMap');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/siteMap',
  });
  return (
    <Sitemap
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

