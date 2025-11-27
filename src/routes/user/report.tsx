
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import { Report} from '../../components/Report/report'
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/report')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'report');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/report',
  });
  return (
    <Report
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

