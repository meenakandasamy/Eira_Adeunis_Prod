import { z } from 'zod'

// Define the schema for a single item
const standardparameterItemSchema = z.object({
  lastUpdatedBy: z.number().optional(),
  createdBy: z.number().optional(),
  description: z.string(),
  customerId: z.number(),
  status: z.number(),
  stdParameterName: z.string(),
  stdUom: z.string(),
  stdId:z.number().optional(),
})

// Define the full payload as an array of items
export const standardparameterSaveSchema = z.array(standardparameterItemSchema)

// For partial updates, each object in the array can have optional fields
export const standardparameterUpdateSchema = standardparameterItemSchema.partial()

// Types
export type standardparameterDTOType = z.infer<typeof standardparameterSaveSchema>
export type standardparameterUpdateDTOType = z.infer<typeof standardparameterUpdateSchema>
