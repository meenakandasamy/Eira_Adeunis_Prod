import { analyticsBaseUrl } from './baseUrl'
import { Validator } from '@/Validation/Schema/ValidatorData'

// import {
//   ExpectedDataSaveSchema,
//   ExpectedDataUpdateSchema,
// } from '@/Validation/Schema/ExpectedDataSchema'

// import type {
//   ExpectedDataDTOType,
//   ExpectedDataUpdateDTOType,
// } from '@/Validation/Schema/ExpectedDataSchema'

// ✅ Enum for Queries
export enum expectedDataQuery {
  FETCH_EXPECTED_DATA = 'fetchExpectedData',
  ADD_EXPECTED_DATA = 'addExpectedData',
  UPDATE_EXPECTED_DATA = 'updateExpectedData',
  DELETE_EXPECTED_DATA = 'deleteExpectedData',
}

// ✅ API Endpoints
enum expectedDataEndpoints {
  fetchExpectedData = import.meta.env.VITE_GET_EXPECTED_DATA_BY_SITE_ID,
  addExpectedData = import.meta.env.VITE_ADD_EXPECTED_DATA,
  updateExpectedData = import.meta.env.VITE_UPDATE_EXPECTED_DATA,
  deleteExpectedData = import.meta.env.VITE_DELETE_EXPECTED_DATA,
}

// ✅ Fetch Expected Data (site + year)
// ✅ Fetch Expected Data (siteId & year as query params)
export const FetchExpectedData = async (
  siteId: number,
  currentYear: number,
) => {
  try {
    const response = await analyticsBaseUrl.get(
      expectedDataEndpoints.fetchExpectedData,
      {
        params: {
          siteId,
          currentYear,
        },
      },
    )

    return response.data
  } catch (error: any) {
    console.error('Error fetching expected data:', error.message)
    throw error
  }
}


// ✅ Add Expected Data
export const AddExpectedData = async (data: ExpectedDataDTOType) => {
  try {
    const parsedData = Validator.parse(ExpectedDataSaveSchema, data)
    if (!parsedData.success) {
      console.error('Expected data add validation issues:', parsedData.issues)
      throw new Error(parsedData.error)
    }

    const response = await datacollectionBaseUrl.post(
      expectedDataEndpoints.addExpectedData,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding expected data:', error.message)
    throw error
  }
}

// ✅ Update Expected Data
export const UpdateExpectedData = async (
  data: ExpectedDataUpdateDTOType,
) => {
  try {
    const parsedData = Validator.parse(ExpectedDataUpdateSchema, data)
    if (!parsedData.success) {
      console.error(
        'Expected data update validation issues:',
        parsedData.issues,
      )
      throw new Error(parsedData.error)
    }

    const response = await datacollectionBaseUrl.put(
      `${expectedDataEndpoints.updateExpectedData}/${parsedData.data.id}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating expected data:', error.message)
    throw error
  }
}

// ✅ Delete Expected Data
export const DeleteExpectedData = async (id: string | number) => {
  try {
    if (!id) throw new Error('Invalid expected data ID')

    const response = await datacollectionBaseUrl.delete(
      `${expectedDataEndpoints.deleteExpectedData}/${id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error deleting expected data:', error.message)
    throw error
  }
}

// ✅ Service Export
export const expectedDataServices = {
  FetchExpectedData,
  AddExpectedData,
  UpdateExpectedData,
  DeleteExpectedData,
}
