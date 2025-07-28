import { baseUrl } from './baseUrl'

// // ✅ Zod Validation (Optional if you want schema validation)
// import {
//   categorySaveSchema,
//   categoryUpdateSchema,
// } from '@/Validation/Schema/CategorySchema'
// import type {
//   categoryDTOType,
//   categoryUpdateDTOType,
// } from '@/Validation/Schema/CategorySchema'
// import { Validator } from '@/Validation/Schema/ValidatorData'

// ✅ Enum for Queries
export enum categoryQuery {
  GET_ALL_CATEGORY = 'getAllCategory',
}

// ✅ API Endpoints
enum categoryEndpoints {
  getAllCategory = import.meta.env.VITE_CATEGORYLIST_GETALL,
}

// ✅ Fetch All Categories
export const FetchAllCategories = async () => {
  try {
    const response = await baseUrl.get(`${categoryEndpoints.getAllCategory}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching categories:', error.message)
    throw error
  }
}

// ✅ Add New Category
// export const AddNewCategory = async (data: { Category: categoryDTOType }) => {
//   try {
//     const parsedData = Validator.parse(categorySaveSchema, data.Category)
//     if (!parsedData.success) {
//       throw new Error(parsedData.error)
//     }
//     const response = await baseUrl.post(
//       `${categoryEndpoints.getAllCategory}`, // If POST endpoint is different, replace here
//       parsedData.data,
//     )
//     return response.data
//   } catch (error: any) {
//     console.error('Error adding category:', error.message)
//     throw error
//   }
// }

// // ✅ Update Category by ID
// export const UpdateCategoryById = async (data: {
//   CategoryId: string
//   Category: categoryUpdateDTOType
// }) => {
//   try {
//     const parsedData = Validator.parse(categoryUpdateSchema, data.Category)
//     if (!parsedData.success) {
//       throw new Error(parsedData.error)
//     }
//     const response = await baseUrl.put(
//       `${categoryEndpoints.getAllCategory}/${data.CategoryId}`, // Adjust endpoint if needed
//       parsedData.data,
//     )
//     return response.data
//   } catch (error: any) {
//     console.error('Error updating category:', error.message)
//     throw error
//   }
// }

// ✅ Service Export
export const categoryServices = {
  FetchAllCategories,
//   AddNewCategory,
//   UpdateCategoryById,
}
