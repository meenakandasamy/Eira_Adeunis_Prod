import { z } from 'zod'

const standardparameterPayloadSchema = z.object({
  lastUpdatedBy: z.number().optional(),
  createdBy: z.number().optional(),
  description: z.string(),
  customerId: z.number(),
  status: z.number(),
  stdParameterName: z.string(),
  stdUom: z.string(),
})

export const standardparameterSaveSchema = standardparameterPayloadSchema
export const standardparameterUpdateSchema = standardparameterPayloadSchema.partial()

export type standardparameterDTOType = z.infer<typeof standardparameterSaveSchema>
export type standardparameterUpdateDTOType = z.infer<typeof standardparameterUpdateSchema>
