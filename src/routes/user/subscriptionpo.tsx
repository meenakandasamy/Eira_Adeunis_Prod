// import {
//   createFileRoute,
//   redirect,
//   useRouteContext,
// } from '@tanstack/react-router';
// import { z } from 'zod';

// import { Subcriptionpo } from '@/components/subscriptionPO/subscriptionpo';
// import { getAccessPermissions } from '@/utils/common/permissions';

// export const Route = createFileRoute('/user/subscriptionpo')({
//   validateSearch: z.object({
//     siteId: z.number().optional(),
//     siteName: z.string().optional(),
//   }),
//   beforeLoad(ctx) {
//     const {
//       context: { session },
//     } = ctx;

//     const {
//       view: isView,
//       create: isCreate,
//       edit: isEdit,
//     } = getAccessPermissions(session, 'siteConfiguration'); // change module key if needed

//     if (!isView) {
//       throw redirect({ to: '/login' });
//     }

//     return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
//   },
//   component: RouteComponent,
// });

// function RouteComponent() {
//   const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({
//     from: '/user/subscriptionpo',
//   });

//   return (
//     <Subcriptionpo
//       hasCreateAccess={hasCreateAccess}
//       hasUpdateAccess={hasUpdateAccess}
//       session={session}
//     />
//   );
// }
