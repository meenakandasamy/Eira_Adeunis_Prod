// import { createFileRoute } from '@tanstack/react-router'
// import EquipmentDetails from '../../components/Equipment/equipmentDetails'

// function RouteComponent() {
//   return <EquipmentDetails
//   hasCreateAccess={true} hasUpdateAccess={true}
//   />
// }

// export const Route = createFileRoute('/user/equipmentDetails')({
//   component: RouteComponent,
// })

import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import EquipmentDetails from '../../components/Equipment/equipmentDetails'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/equipmentDetails')({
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

    from: '/user/equipmentDetails',
  });
  return (
    <EquipmentDetails
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}