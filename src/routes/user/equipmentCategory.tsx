
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import EquipmentCategory from '../../components/EquipmentCategory/equipmentCategory';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/equipmentCategory')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'equipmentCategory');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/equipmentCategory',
  });
  return (
    <EquipmentCategory
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

