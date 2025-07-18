
import { createFileRoute } from '@tanstack/react-router';
import  ErrorCode  from '../../components/ErrorCode/ErrorCode';
function RouteComponent() {
  return <ErrorCode  />;
}

export const Route = createFileRoute('/user/errorCode')({
  component: RouteComponent,
});
