import { z } from "zod";

export const SubscriptionPayloadSchema = z.object({
  siteId: z.number(),
    emailId: z.string().email().optional(),
  poNumber: z.string(),
 PoFromDate: z.coerce.date(),
  PoToDate: z.coerce.date(),
  ssubscriptionPlan: z.string().optional(),
  createdBy: z.string(),
  status: z.number()
});

export const SubscriptionUpdateSchema = SubscriptionPayloadSchema.partial();
export type SubscriptionDTOType = z.infer<typeof SubscriptionPayloadSchema>;
export type SubscriptionUpdateDTOType = z.infer<typeof SubscriptionUpdateSchema>;
