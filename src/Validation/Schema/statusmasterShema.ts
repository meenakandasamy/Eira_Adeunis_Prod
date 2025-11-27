import { z } from 'zod'

const statusmasterPayloadSchema = z.object({
  description: z.string(),
createdBy:z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  statusCode: z.number(),
  status:z.number(),
  statusMasterId: z.number().optional(),
  statusMessage:z.string(),
  derivedStatus:z.number(),
  derivedStatusName:z.string().optional(),
  statusMapingId:z.string().optional(),
  derivedStatusId:z.number().optional(),
statusId:z.number().optional()

})

export const statusmasterSaveSchema = statusmasterPayloadSchema
export const statusmasterUpdateSchema = statusmasterPayloadSchema.partial()
export type statusmasterDTOType = z.infer<typeof statusmasterSaveSchema>
export type statusmasterUpdateDTOType = z.infer<typeof statusmasterUpdateSchema>


