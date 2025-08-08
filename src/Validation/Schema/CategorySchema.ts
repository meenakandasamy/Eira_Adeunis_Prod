// import { z } from 'zod'

// // ✅ Category Save Schema
// export const categorySaveSchema = z.object({
//   sectorName: z.string().min(1, 'Sector name is required'),
//   equipmentCategory: z.string().min(1, 'Equipment category is required'),
//   categoryCode: z.string().min(1, 'Category code is required'),
//   categoryDescription: z.string().optional(),
//   categoryGroup: z.string().optional(),
//   status: z.enum(['Active', 'Inactive']).default('Active'),
// })

// // ✅ Category Update Schema
// export const categoryUpdateSchema = z.object({
//   sectorName: z.string().min(1, 'Sector name is required'),
//   equipmentCategory: z.string().min(1, 'Equipment category is required'),
//   categoryCode: z.string().min(1, 'Category code is required'),
//   categoryDescription: z.string().optional(),
//   categoryGroup: z.string().optional(),
//   status: z.enum(['Active', 'Inactive']).default('Active'),
// })

// // ✅ Type definitions
// export type categoryDTOType = z.infer<typeof categorySaveSchema>
// export type categoryUpdateDTOType = z.infer<typeof categoryUpdateSchema>

// // ✅ Category interface for API responses
// export interface Category {
//   categoryId: number
//   sectorName: string
//   equipmentCategory: string
//   categoryCode: string
//   categoryDescription?: string
//   categoryGroup?: string
//   status: number
//   createdDate: string
//   updatedOn?: string
// }
