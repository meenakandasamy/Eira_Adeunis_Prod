import { z } from 'zod';
const BaseSiteSchema = z.object({
  createdDate: z.string().optional(),
  lastUpdatedDate: z.string().optional(),
  SiteId: z.number().optional(),
  SiteName: z.string(),
  SiteCategory: z.string(),
  description: z.string(),
  hsnCode: z.string(),
  unitPrice: z.number(),
  vendorId: z.number(),
  vendorName: z.string().optional(),
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
  status: z.number(),
});

export const SiteSaveSchema = BaseSiteSchema;
export const SiteUpdateSchema = BaseSiteSchema.partial();
export type SiteDTOType = z.infer<typeof SiteSaveSchema>;
export type SiteUpdateDTOType = z.infer<typeof SiteUpdateSchema>;
