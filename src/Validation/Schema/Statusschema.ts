import { z } from 'zod'

const statusPayloadSchema = z.object({
  statusMasterName: z.string(),
createdBy:z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  customerId: z.number(),
  status: z.number(),
  customerName:z.string().optional(),
  statusMasterId:z.number().optional(),
  createdDate:z.number().optional(),
statusId:z.number().optional()
})

export const statusSaveSchema = statusPayloadSchema
export const statusUpdateSchema = statusPayloadSchema.partial()
export type statusDTOType = z.infer<typeof statusSaveSchema>
export type statusUpdateDTOType = z.infer<typeof statusUpdateSchema>


