import { baseUrl } from './baseUrl'
export enum dropdownQuery {
  GET_COUNTRY_BASE_STATE = 'getallstate',
  GET_CATEGORY_BASE_CATEGORY = 'getallcategory',
}
enum dropdownEndpoints {
  getallstate = import.meta.env.VITE_COUNTRY_BASE_STATE,
  getallcategory = import.meta.env.VITE_CATEGORY_GETALL,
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
export const dropdownServices = {
  FetchAllState,
  FetchEquipmentcategory,
}
