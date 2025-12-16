import { z } from "zod";

export const SubscriptionPayloadSchema = z.object({
  siteId: z.number(),
    emailId: z.string().email().optional(),
  poNumber: z.string(),
  poFromDate: z.union([z.number(), z.null(), z.string()]).optional(), // ✅ Flexible
  poToDate: z.union([z.number(), z.null(), z.string()]).optional(),   // ✅ Flexible
  subscriptionPlan: z.string().optional(),
  createdBy: z.number().optional(),
  status: z.number()
});

export const SubscriptionUpdateSchema = SubscriptionPayloadSchema.partial();
export type SubscriptionDTOType = z.infer<typeof SubscriptionPayloadSchema>;
export type SubscriptionUpdateDTOType = z.infer<typeof SubscriptionUpdateSchema>;
