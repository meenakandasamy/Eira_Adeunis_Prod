import { createFileRoute } from '@tanstack/react-router';
import SiteConfiguration from '../../components/Site/siteoverviewtable';
import { z } from 'zod';

export const Route = createFileRoute('/user/siteoverview')({
  component: RouteComponent,
  validateSearch: z.object({
    siteName: z.string(),
    siteId: z.number(),
  }),
});

function RouteComponent() {
  return <SiteConfiguration />;
}