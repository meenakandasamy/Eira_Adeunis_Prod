import { z } from "zod";
const PODetailSchema = z.object({
  file: z.string(),      // base64
  fileName: z.string(),
});
export const SubscriptionPayloadSchema = z.object({
  siteId: z.number(),
    emailId: z.string().email().optional(),
  poNumber: z.string(),
  PoFromDate: z.union([z.number(), z.null(), z.string()]).optional(),
  PoToDate: z.union([z.number(), z.null(), z.string()]).optional(),   
  subscriptionPlan: z.string().optional(),
  createdBy: z.number().optional(),
  status: z.number(),
    podetails: z.array(PODetailSchema).optional(),
  
});

export const SubscriptionUpdateSchema = SubscriptionPayloadSchema.partial();
export type SubscriptionDTOType = z.infer<typeof SubscriptionPayloadSchema>;
export type SubscriptionUpdateDTOType = z.infer<typeof SubscriptionUpdateSchema>;
