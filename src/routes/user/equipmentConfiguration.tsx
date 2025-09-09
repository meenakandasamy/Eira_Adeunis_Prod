
// import { createFileRoute } from '@tanstack/react-router'
// import EquipmentConfig from '../../components/EquipmentConfig/equipmentConfig';

// function RouteComponent() {
//   return <EquipmentConfig  />;
// }

// export const Route = createFileRoute('/user/equipmentConfiguration')({
//   component: RouteComponent,
// });
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import {EquipmentConfig} from '../../components/EquipmentConfig/equipmentConfig';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/equipmentConfiguration')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'equipmentConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/equipmentConfiguration',
  });
  return (
    <EquipmentConfig
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}