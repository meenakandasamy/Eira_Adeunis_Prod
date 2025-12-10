import { z } from "zod";

export const SubscriptionPayloadSchema = z.object({
  siteId: z.number(),
  emailId: z.string().email(),
  subscriptionId: z.number(),
  poNumber: z.string(),
  PoFromDate: z.string(), // Use z.coerce.date() if API expects Date
  PoToDate: z.string(),
  subscriptionPlan: z.string(),
  createdBy: z.string(),
  status: z.number()
});

export const SubscriptionUpdateSchema = SubscriptionPayloadSchema.partial();
export type SubscriptionDTOType = z.infer<typeof SubscriptionPayloadSchema>;
export type SubscriptionUpdateDTOType = z.infer<typeof SubscriptionUpdateSchema>;
