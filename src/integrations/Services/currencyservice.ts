import { analyticsBaseUrl } from './baseUrl'
import { Validator } from '@/Validation/Schema/ValidatorData'
import {
  CurrencySaveSchema,
  CurrencyUpdateSchema,
} from '../../Validation/Schema/CurrencySchema'

import type {
  CurrencyDTOType,
  CurrencyUpdateDTOType,
} from '../../Validation/Schema/CurrencySchema'

// ✅ Enum for Queries
export enum currencyQuery {
  FETCH_CURRENCY_DATA = 'fetchCurrencyData',
  ADD_CURRENCY_DATA = 'addCurrencyData',
  UPDATE_CURRENCY_DATA = 'updateCurrencyData',
}

// ✅ API Endpoints
enum currencyEndpoints {
  fetchCurrencyData = import.meta.env.VITE_GET_CURRENCY_DATA,
  addCurrencyData = import.meta.env.VITE_ADD_CURRENCY_DATA,
  updateCurrencyData = import.meta.env.VITE_UPDATE_CURRENCY_DATA,
    deleteCurrencyData = import.meta.env.VITE_DELETE_CURRENCY_DATA, // <-- new

}

// ✅ Fetch Currency Data for a site
export const FetchCurrencyData = async (siteId: number) => {
  try {
    const response = await analyticsBaseUrl.get(`${currencyEndpoints.fetchCurrencyData}?siteId=${siteId}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching currency data:', error.message)
    throw error
  }
}

export const DeleteCurrencyData = async (id: string | number) => {
  try {
    if (!id) throw new Error('Invalid currency ID for deletion')

    const response = await analyticsBaseUrl.delete(`${currencyEndpoints.deleteCurrencyData}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error deleting currency data:', error.message)
    throw error
  }
}


// ✅ Add New Currency Data (backend expects an array)
export const AddCurrencyData = async (data: CurrencyDTOType) => {
  try {
    const parsedData = Validator.parse(CurrencySaveSchema, data)
    if (!parsedData.success) {
      console.error('Currency add validation issues:', parsedData.issues)
      throw new Error(parsedData.error)
    }
    const response = await analyticsBaseUrl.post(
      `${currencyEndpoints.addCurrencyData}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding currency data:', error.message)
    throw error
  }
}

// ✅ Update Currency Data (backend expects object with id)
export const UpdateCurrencyData = async (data: CurrencyUpdateDTOType) => {
  try {
    const parsedData = Validator.parse(CurrencyUpdateSchema, data)
    if (!parsedData.success) {
      console.error('Currency update validation issues:', parsedData.issues)
      throw new Error(parsedData.error)
    }
    const response = await analyticsBaseUrl.put(
      `${currencyEndpoints.updateCurrencyData}/${parsedData.data.id}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating currency data:', error.message)
    throw error
  }
}

// ✅ Service Export
export const currencyServices = {
  FetchCurrencyData,
  AddCurrencyData,
  UpdateCurrencyData,
  DeleteCurrencyData
}
