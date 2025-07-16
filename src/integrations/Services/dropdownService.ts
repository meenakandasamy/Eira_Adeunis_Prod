import { baseUrl } from './baseUrl'
import { env } from '@/env'

export enum dropdownQuery {
  GET_COUNTRY_BASE_STATE = 'getallstate',
  GET_CATEGORY_BASE_CATEGORY = 'getallcategory',
  GET_SITE_DROPDOWN_BY_USERID = 'getSiteDropdownByUserId',
  GET_EQUIPMENT_DROPDOWN_BY_USERID = 'getEquipmentDropdownByUserId',
}
enum dropdownEndpoints {
  getallstate = import.meta.env.VITE_COUNTRY_BASE_STATE,
  getallcategory = import.meta.env.VITE_CATEGORY_GETALL,
  getSiteDropdownByUserId = env.VITE_GET_SITEDROPDOWN_BY_USERID as unknown as number,
  getEquipmentDropdownByUserId = env.VITE_GET_EQUIPMENT_DROPDOWN_BY_SITEID as unknown as number,
}

const FetchAllState = async (vendorId: string | number) => {
  console.log(vendorId)

  try {
    const response = await baseUrl.get(
      `${dropdownEndpoints.getallstate}/${vendorId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching vendor dropdown:', error.message)
    throw error
  }
}
const FetchEquipmentcategory = async (categoryId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${dropdownEndpoints.getallcategory}/${categoryId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching vendor dropdown:', error.message)
    throw error
  }
}

const FetchSiteDropdownByUserId = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${dropdownEndpoints.getSiteDropdownByUserId}/${userId}`,
    )
    console.log(response.data)
    return response.data
  } catch (error: any) {
    console.error('Error fetching vendor dropdown:', error.message)
    throw error
  }
}

const FetchEquipmentDropdownBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${dropdownEndpoints.getEquipmentDropdownByUserId}/${siteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching vendor dropdown:', error.message)
    throw error
  }
}

export const dropdownServices = {
  FetchAllState,
  FetchEquipmentcategory,
  FetchSiteDropdownByUserId,
  FetchEquipmentDropdownBySiteId,
}
