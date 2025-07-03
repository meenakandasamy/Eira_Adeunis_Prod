// @/api/user.api.ts

import { baseUrl } from './baseUrl'
import type { UserDTO } from '@/modal/userDTO'
import {
  UserSaveSchema,
  UserUpdateSchema,
} from '@/Validation/Schema/Userscheme'

export enum UserQuery {
  GET_USERS_BY_CUSTOMER_ID = 'getUsersByCustomerId',
}

enum UserEndpoints {
  getAllUsers = import.meta.env.VITE_GETALL_USER_CONFIGURATION,
}

const customerId = 2

export const FetchAllUsers = async () => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllUsers}/${customerId}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Users:', error.message)
    throw error
  }
}

// Exporting as a single service object
export const userServices = {
  FetchAllUsers,
}
