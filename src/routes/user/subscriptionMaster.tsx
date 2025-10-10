import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import SubscriptionMaster from '../../components/Subscription/subscriptionMaster';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/subscriptionMaster')({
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
  const { session } = useRouteContext({ from: '/user/subscriptionMaster' });
  const { hasCreateAccess, hasUpdateAccess } = getAccessPermissions(session);

  return (
    <SubscriptionMaster
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}
