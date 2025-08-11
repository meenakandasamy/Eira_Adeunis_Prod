import { z } from 'zod'

// ✅ Payload schema for creating a category
const categoryCreateSchema = z.object({
  categoryCode: z.string().optional(), // Can be empty
  categoryDescription: z.string(),
  createdBy: z.string(),
  categoryGroup: z.string().optional(), // Can be empty
  equipmentCategory: z.string(),
  status: z.number(),
  sectorTypeId: z.number(),
})

// ✅ Payload schema for updating a category
const categoryUpdateSchemaConst = z.object({
  categoryCode: z.string().optional(), // Can be empty
  categoryDescription: z.string().optional(),
  lastUpdatedBy: z.string(),
  categoryGroup: z.string().optional(), // Can be empty
  equipmentCategory: z.string().optional(),
  status: z.number().optional(),
  sectorTypeId: z.number().optional(),
})

export const categorySaveSchema = categoryCreateSchema
export const categoryUpdateSchema = categoryUpdateSchemaConst

export type categoryDTOType = z.infer<typeof categoryCreateSchema>
export type categoryUpdateDTOType = z.infer<typeof categoryUpdateSchemaConst>
