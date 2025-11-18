import { z } from 'zod';

const ReportPayloadSchema = z.object({
  userId: z.number(),
  range: z.string(),
  parameterIds: z.array(z.number()),
  reportName: z.string(),
  status: z.number(),
  emailId: z.array(z.string().email()),
  emailId_CC: z.array(z.string().email()).optional(),
  siteId: z.number(),
  categoryName: z.string(),
  exportType:z.string(),
  isAbtMeter:z.boolean(),
  siteName: z.string().optional(),
});

export const ReportSaveSchema = ReportPayloadSchema;
export const ReportUpdateSchema = ReportPayloadSchema.partial();

export type ReportDTOType = z.infer<typeof ReportSaveSchema>;
export type ReportUpdateDTOType = z.infer<typeof ReportUpdateSchema>;
