
import {
  createFileRoute,
  redirect,
  useRouteContext,
} from '@tanstack/react-router';
import  {Errorcode}  from '../../components/ErrorCode/ErrorCode';
import { getAccessPermissions } from '@/utils/common/permissions';

export const Route = createFileRoute('/user/errorCode')({
  beforeLoad(ctx) {
    const {
      context: { session },
    } = ctx;
    const {
      view: isView,
      create: isCreate,
      edit: isEdit,
    } = getAccessPermissions(session, 'errorConfiguration');
    if (!isView) {
      throw redirect({ to: '/login' });
    }
    return { hasCreateAccess: isCreate, hasUpdateAccess: isEdit };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { hasCreateAccess, hasUpdateAccess, session } = useRouteContext({

    from: '/user/errorCode',
  });
  return (
    <Errorcode
      hasCreateAccess={hasCreateAccess}
      hasUpdateAccess={hasUpdateAccess}
      session={session}
    />
  );
}

