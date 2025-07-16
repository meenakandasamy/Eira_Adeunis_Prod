import { z } from 'zod'

const standardparameterPayloadSchema = z.object({
  standardparameterMasterName: z.string(),
createdBy:z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  customerId: z.number(),
  standardparameter: z.number(),
  standardparameterMasterId:z.number().optional(),
  createdDate:z.number().optional(),

})

export const standardparameterSaveSchema = standardparameterPayloadSchema
export const standardparameterUpdateSchema = standardparameterPayloadSchema.partial()
export type standardparameterDTOType = z.infer<typeof standardparameterSaveSchema>
export type standardparameterUpdateDTOType = z.infer<typeof standardparameterUpdateSchema>


