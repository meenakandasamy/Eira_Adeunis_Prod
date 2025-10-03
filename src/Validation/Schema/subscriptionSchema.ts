import { z } from 'zod'

const subscriptionPayloadSchema = z.object({
  description: z.string(),
createdBy:z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  statusCode: z.number(),
  status:z.number(),
  statusMasterId: z.number().optional(),
  statusMessage:z.string(),
derivedStatus:z.number(),
  derivedStatusName:z.string().optional(),
  statusMapingId:z.number()


})
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const dateSchema = z.string()
  .regex(dateRegex, "Date must be in YYYY-MM-DD format")
  .refine((date) => !isNaN(Date.parse(date)), { message: "Invalid date value" });

const subscriptionlistPayload = z.object({
  companyId:z.number(),
  customerName:z.string().optional(),
    companyName:z.string().optional(),
  customerId: z.number().optional(),
  poFromDate: dateSchema.optional(),
  poToDate: dateSchema.optional(),
});
export const subscriptionSaveSchema = subscriptionPayloadSchema
export const subscriptionUpdateSchema = subscriptionPayloadSchema.partial()
export const subscriptionlistSchema = subscriptionlistPayload.partial()
export type subscriptionDTOType = z.infer<typeof subscriptionSaveSchema>
export type subscriptionUpdateDTOType = z.infer<typeof subscriptionUpdateSchema>

export type subscriptionlistDTOType = z.infer<typeof subscriptionlistSchema>