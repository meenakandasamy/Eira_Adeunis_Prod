
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
 import {CustomerConfiguration}  from '../../components/Customer/customerConfiguration'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/customerConfiguration')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'customerConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/customerConfiguration',
  });
  return (
    <CustomerConfiguration
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}