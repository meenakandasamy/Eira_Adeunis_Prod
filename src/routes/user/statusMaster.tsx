import { createFileRoute } from '@tanstack/react-router';
import StatusMaster from '../../components/Status/statusMaster';
import { z } from 'zod';

export const Route = createFileRoute('/user/statusMaster')({
  component: RouteComponent,
  validateSearch: z.object({
   statusMasterId:z.number(),
  }),
});

function RouteComponent() {
  return <StatusMaster />;
}