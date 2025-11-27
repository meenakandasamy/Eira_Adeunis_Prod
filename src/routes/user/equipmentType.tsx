
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {EquipmentType} from '../../components/equipmentType/equipmentType'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/equipmentType')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'equipmentTypeConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/equipmentType',
  });
  return (
    <EquipmentType
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

