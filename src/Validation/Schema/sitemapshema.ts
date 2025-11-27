import { string, z } from "zod";

const sitemapPayloadSchema = z.object({
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
  userName:string().optional(),
  siteName:string().optional(),
  siteUserMappings: z.array(
    z.object({
      siteIds: z.array(z.number()).nonempty(),
      userId: z.array(z.number()).nonempty()
    })
  )
});

export const sitemapSaveSchema = sitemapPayloadSchema;
export const sitemapUpdateSchema = sitemapPayloadSchema.partial();

export type SitemapDTOType = z.infer<typeof sitemapSaveSchema>;
export type SitemapUpdateDTOType = z.infer<typeof sitemapUpdateSchema>;
