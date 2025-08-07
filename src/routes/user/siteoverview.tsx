import { createFileRoute } from '@tanstack/react-router';
import SitOverview from '../../components/Site/siteoverviewtable';
import { z } from 'zod';

export const Route = createFileRoute('/user/siteoverview')({
  component: RouteComponent,
  validateSearch: z.object({
    siteName: z.string().optional(),
    siteId: z.number().optional(),
  }),
});

function RouteComponent() {
  return <SitOverview />;
}