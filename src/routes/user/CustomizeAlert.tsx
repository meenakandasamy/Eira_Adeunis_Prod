
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import {Customizealert }from '../../components/Alert/Customizealert';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/CustomizeAlert')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'customizedAlert');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/CustomizeAlert',
  });
  return (
    <Customizealert
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

