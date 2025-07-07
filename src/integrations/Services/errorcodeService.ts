// import { baseUrl } from './baseUrl';

// export enum ErrorCodeQuery {
//   GET_ALL_ERROR_CODES = 'getAllErrorCodesByCustomerId',
// }

// enum ErrorCodeEndpoints {
//   getAllErrorCodesByCustomerId = import.meta.env.VITE_GET_ALL_CUSTOMERS_BY_COMPANY_ID,
// }

// const customerId = 2;

// export const FetchAllErrorCodes = async () => {
//   try {
//     const response = await baseUrl.get(
//       `${ErrorCodeEndpoints.getAllErrorCodesByCustomerId}/${customerId}`
//     );
//     return response.data;
//   } catch (error: any) {
//     console.error('Error fetching error codes:', error.message);
//     throw error;
//   }
// };


// export const errorCodeServices = {
//   FetchAllErrorCodes,
  
// };
import { baseUrl } from './baseUrl';

export enum ErrorCodeQuery {
  GET_ALL_ERROR_CODES = 'getAllErrorCodesByCustomerId',
  GET_ALL_CATEGORIES = 'getAllCategoryListByCustomerId',
  GET_ALL_EQUIPMENT_TYPES = 'getAllEquipmentTypeList',
}

enum ErrorCodeEndpoints {
  getAllErrorCodesByCustomerId = import.meta.env.VITE_GET_ALL_CUSTOMERS_BY_COMPANY_ID,
  getAllCategoryListByCustomerId = import.meta.env.VITE_GET_ALL_CATEGORY_BY_CUSTOMER_ID,
  getAllEquipmentTypeList = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST,
}

const customerId = 2;

export const FetchAllErrorCodes = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllErrorCodesByCustomerId}/${customerId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching error codes:', error.message);
    throw error;
  }
};

export const FetchCategoryListByCustomerId = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllCategoryListByCustomerId}/${customerId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching category list:', error.message);
    throw error;
  }
};

export const FetchAllEquipmentTypeList = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllEquipmentTypeList}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching equipment types:', error.message);
    throw error;
  }
};

export const errorCodeServices = {
  FetchAllErrorCodes,
  FetchCategoryListByCustomerId,
  FetchAllEquipmentTypeList,
};
