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
    if (!session) {
      throw redirect({
        to: '/login',
        search: {
          redirect: ctx.location.href,
        },
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { session } = useRouteContext({ from: '/user/expectedData' });
  const { hasCreateAccess, hasUpdateAccess } = getAccessPermissions(session);

  return (
    <ExpectedData
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}
