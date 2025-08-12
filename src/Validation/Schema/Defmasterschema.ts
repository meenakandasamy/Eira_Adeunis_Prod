import { z } from 'zod'

const DefmasterPayloadSchema = z.object({
  defMasterName: z.string(),
  createdBy: z.string().optional(),
  lastUpdatedBy:z.string().optional(),
 equipmentMakeId: z.number(),
 equipmentMakeName: z.string().optional(),
  status: z.number(),
  defMasterId:z.number().optional()
})


export const DefmasterSaveSchema = DefmasterPayloadSchema
export const DefmasterUpdateSchema = DefmasterPayloadSchema.partial()

export type DefmasterDTOType = z.infer<typeof DefmasterSaveSchema>
export type DefmasterUpdateDTOType = z.infer<typeof DefmasterPayloadSchema>
