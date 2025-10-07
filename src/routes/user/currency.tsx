import { createFileRoute } from '@tanstack/react-router'
import Currency from '../../components/currency/currency';

function RouteComponent() {
  return <Currency/>;
}

export const Route = createFileRoute('/user/currency')({
  component: RouteComponent,
});