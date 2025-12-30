import { analyticsBaseUrl,enerparc} from './baseUrl'
import { Validator } from '@/Validation/Schema/ValidatorData'

import {
  ExpectedDataSaveSchema,
  ExpectedDataUpdateSchema,
} from '@/Validation/Schema/ExpectedDataSchema'

import type {
  ExpectedDataSaveDTOType,
  ExpectedDataUpdateDTOType,
} from '@/Validation/Schema/ExpectedDataSchema'

// ✅ Enum for Queries
export enum expectedDataQuery {
  FETCH_EXPECTED_DATA = 'fetchExpectedData',
  ADD_EXPECTED_DATA = 'addExpectedData',
  UPDATE_EXPECTED_DATA = 'updateExpectedData',
  
}

// ✅ API Endpoints
enum expectedDataEndpoints {
  fetchExpectedData = import.meta.env.VITE_GET_EXPECTED_DATA_BY_SITE_ID,
  findMonthList = import.meta.env.VITE_FIND_MONTH_LIST,
  addExpectedData = import.meta.env.VITE_ADD_EXPECTED_DATA,
  updateExpectedData = import.meta.env.VITE_UPDATE_EXPECTED_DATA,
  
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

export const FindMonthList = async () => {
  try {
    const response = await enerparc.get(
      expectedDataEndpoints.findMonthList,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching month list:', error?.message)
    throw error
  }
}

/* =========================================================
   ✅ ADD EXPECTED DATA
   POST /api/addExpectedData
========================================================= */
// ADD EXPECTED DATA
export const AddExpectedData = async (
  payload: ExpectedDataSaveDTOType[],
) => {
  try {
    new Validator(ExpectedDataSaveSchema.array(), payload)

    const response = await analyticsBaseUrl.post(
      expectedDataEndpoints.addExpectedData,
      payload,
    )

    return response.data
  } catch (error: any) {
    console.error('Error adding expected data:', error?.message)
    throw error
  }
}


/* =========================================================
   ✅ UPDATE EXPECTED DATA
   PUT /api/updateExpectedData/{id}
========================================================= */
export const UpdateExpectedData = async ({
  id,
  data,
}: {
  id: string | number
  data: ExpectedDataUpdateDTOType
}) => {
  try {
    // 🔐 Validate payload using Zod (FIX: use `new`)
    new Validator(ExpectedDataUpdateSchema, data)

    const response = await analyticsBaseUrl.put(
      `${expectedDataEndpoints.updateExpectedData}/${id}`,
      data,
    )

    return response.data
  } catch (error: any) {
    console.error('Error updating expected data:', error?.message)
    throw error
  }
}



// ✅ Service Export
export const expectedDataServices = {
  FetchExpectedData,
  FindMonthList,
  AddExpectedData,
  UpdateExpectedData,
}
