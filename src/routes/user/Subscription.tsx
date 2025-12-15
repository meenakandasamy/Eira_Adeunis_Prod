// import {
//   createFileRoute,
//   redirect,
//   useRouteContext,
// } from '@tanstack/react-router';
//  import {Subscription} from '../../components/subscriptionPO/subscriptionpo';
// import { getAccessPermissions } from '@/utils/common/permissions';

// export const Route = createFileRoute('/user/Subscription')({
//   beforeLoad(ctx) {
//     const {
//       context: { session },
//     } = ctx;
//     const {
//       view: isView,
//       create: isCreate,
//       edit: isEdit,
//     } = getAccessPermissions(session, 'userSiteMap');
//     if (!isView) {
//       throw redirect({ to: '/login' });
//     }
//     return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
//   },
//   component: RouteComponent,
// });

// function RouteComponent() {
//   const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

//     from: '/user/Subscription',
//   });
//   return (
//     <Subscription
//       hasCreateAccess={hasCreateAccess}
//       hasUpdateAccess={hasUpdateAccess}
//       session={session}
//     />
//   );
// }