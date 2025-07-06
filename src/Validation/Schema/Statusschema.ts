import { z } from 'zod'

const statusPayloadSchema = z.object({
  statusMasterName: z.string(),
  lastUpdatedBy: z.string().optional(),
  customerId: z.number(),
  statusId: z.number().optional(),
})

export const statusSaveSchema = statusPayloadSchema
export const statusUpdateSchema = statusPayloadSchema.partial()
export type statusDTOType = z.infer<typeof statusSaveSchema>
export type statusUpdateDTOType = z.infer<typeof statusUpdateSchema>
