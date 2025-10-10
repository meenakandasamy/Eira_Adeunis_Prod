import { baseUrl } from './baseUrl'

import {
  subscriptionUpdateSchema,
  subscriptionSaveSchema,
  subscriptionlistSchema
} from '@/Validation/Schema/subscriptionSchema'
import type {
  subscriptionDTOType,
  subscriptionUpdateDTOType,
  subscriptionlistDTOType,
} from '@/Validation/Schema/subscriptionSchema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum subscriptionQuery {
  GET_ALL_COMPANYLIST_LIST = 'getAllcompanylist',
    GET_ALL_STATUS_VALUES = 'getAllStatusList',
}
enum subscriptionEndpoints {
  getAllcompanylist = import.meta.env.VITE_GETALL_COMPANY_LIST,
   
    getStatuscustomer = import.meta.env.VITE_GETALL_STATUS_BY_CUSTOMERID,
  updatestatus = import.meta.env.VITE_STATUS_CONFIG_UPDATE,
  getSubscription = import.meta.env.VITE_SUBSCRIPTION_FILLTER,
  addstatus = import.meta.env.VITE_STATUS_CONFIG_SAVE,
    getAllStatusValues = import.meta.env.VITE_GET_ALL_STATUS_LIST,

  
}

export const FetchAllCompanylist = async () => {
  try {
    const response = await baseUrl.get(`${subscriptionEndpoints.getAllcompanylist}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching subscription:', error.message)
    throw error
  }
}

export const FetchAllStatusValues = async () => {
  try {
    const response = await baseUrl.get(`${subscriptionEndpoints.getAllStatusValues}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching status values:', error.message);
    throw error;
  }
};

// export const UpdatestatusById = async (data: {
//   StatusId: string
//   Status: statusUpdateDTOType
// }) => {
//   console.log(data)

//   try {
//     const parsedData = Validator.parse(statusUpdateSchema, data.Status)
//     if (!parsedData.success) {
//       throw new Error(parsedData.error)
//     }
//     const response = await baseUrl.put(
//       `${subscriptionEndpoints.updatestatus}/${data.StatusId}`,
//       parsedData.data,
//     )
//     return response.data
//   } catch (error: any) {
//     console.error('Error updating status:', error.message)
//     throw error
//   }
// }

export const AddNewSubscription = async (data: { subscription:subscriptionDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(subscriptionSaveSchema, data.subscription)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${subscriptionEndpoints.addstatus}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding status:', error.message)
    throw error
  }
}
export const  GetSubscriptionList= async (data:{ subscription:subscriptionlistDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(subscriptionlistSchema, data.subscription)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${subscriptionEndpoints.getSubscription}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding status:', error.message)
    throw error
  }
}


export const subscriptionervices = {
 FetchAllCompanylist,
FetchAllStatusValues,
  AddNewSubscription,
  GetSubscriptionList
//   UpdatestatusById,

}