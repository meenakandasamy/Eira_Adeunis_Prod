import { baseUrl } from './baseUrl'

// ✅ Zod Validation (Optional if you want schema validation)
// import {
//   categorySaveSchema,
//   categoryUpdateSchema,
// } from '@/Validation/Schema/CategorySchema'
// import type {
//   categoryDTOType,
//   categoryUpdateDTOType,
// } from '@/Validation/Schema/CategorySchema'
import { Validator } from '@/Validation/Schema/ValidatorData'

// ✅ Enum for Queries
export enum categoryQuery {
  GET_ALL_CATEGORY = 'getAllCategory',
  GET_ALL_SECTOR_TYPE = 'getAllSectorType',
}

// ✅ API Endpoints
enum categoryEndpoints {
  getAllCategory = import.meta.env.VITE_CATEGORYL_GETALL,
  getAllSectorType = import.meta.env.VITE_SECTORTYPE_GETALL,
  addCategory = import.meta.env.VITE_CATEGORY_SAVE,
  updateCategory = import.meta.env.VITE_CATEGORY_UPDATE,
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

// ✅ Fetch All Sector Types
export const FetchAllSectorTypes = async () => {
  try {
    const response = await baseUrl.get(`${categoryEndpoints.getAllSectorType}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching sector types:', error.message)
    throw error
  }
}

// ✅ Add New Category
export const AddNewCategory = async (data: { Category: categoryDTOType }) => {
  try {
    const parsedData = Validator.parse(categorySaveSchema, data.Category)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${categoryEndpoints.addCategory}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding category:', error.message)
    throw error
  }
}

// ✅ Update Category by ID
export const UpdateCategoryById = async (data: {
  CategoryId: string
  Category: categoryUpdateDTOType
}) => {
  try {
    const parsedData = Validator.parse(categoryUpdateSchema, data.Category)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${categoryEndpoints.updateCategory}/${data.CategoryId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating category:', error.message)
    throw error
  }
}

// ✅ Service Export
export const categoryServices = {
  FetchAllCategories,
  FetchAllSectorTypes,
  AddNewCategory,
  UpdateCategoryById,
}
