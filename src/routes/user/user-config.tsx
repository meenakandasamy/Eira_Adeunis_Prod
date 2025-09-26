import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import {UserConfiguration} from '../../components/UserConfig/userConfiguration'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/user-config')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'userConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/user-config',
  });
  return (
    <UserConfiguration
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}