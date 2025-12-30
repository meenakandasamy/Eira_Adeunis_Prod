import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import ExpectedData from '../../components/ExpectedData/expectedData';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/expectedData')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'viewAnalytics');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/expectedData',
  });
  return (
    <ExpectedData
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}
