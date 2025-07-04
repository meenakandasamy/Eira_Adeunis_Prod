// // @/api/user.api.ts

// import { baseUrl } from './baseUrl'
// import type { UserDTO } from '@/modal/userDTO'
// import {
//   UserSaveSchema,
//   UserUpdateSchema,
// } from '@/Validation/Schema/Userscheme'

// export enum UserQuery {
//   GET_USERS_BY_CUSTOMER_ID = 'getUsersByCustomerId',
// }

// enum UserEndpoints {
//   getAllUsers = import.meta.env.VITE_GETALL_USER_CONFIGURATION,
// }

// const customerId = 2

// export const FetchAllUsers = async () => {
//   try {
//     const response = await baseUrl.get(`${UserEndpoints.getAllUsers}/${customerId}`)
//     return response.data
//   } catch (error: any) {
//     console.error('Error fetching Users:', error.message)
//     throw error
//   }
// }

// // Exporting as a single service object
// export const userServices = {
//   FetchAllUsers,
// }
// src/api/user.api.ts

// @/integrations/Services/userService.ts
import { baseUrl } from './baseUrl';
import type { UserDTO, UserUpdateDTO } from '@/modal/userDTO';
import { UserSaveSchema, UserUpdateSchema } from '@/Validation/Schema/Userscheme';

export enum UserQuery {
  GET_USERS_BY_CUSTOMER_ID = 'getUsersByCustomerId',
  ADD_USER = 'addUser',
  UPDATE_USER = 'updateUser',
}

enum UserEndpoints {
  getAllUsers = import.meta.env.VITE_GETALL_USER_CONFIGURATION,
  saveUser = import.meta.env.VITE_USER_SAVE,
  updateUser = import.meta.env.VITE_USER_UPDATE,
}

const customerId = 2;

export const FetchAllUsers = async () => {
  const res = await baseUrl.get(`${UserEndpoints.getAllUsers}/${customerId}`);
  return res.data;
};

export const AddNewUser = async ({ user }: { user: UserDTO }) => {
  const validated = UserSaveSchema.parse(user);
  const res = await baseUrl.post(UserEndpoints.saveUser, validated);
  return res.data;
};

export const UpdateUserById = async ({ userId, user }: { userId: string; user: UserUpdateDTO }) => {
  const validated = UserUpdateSchema.parse(user);
  const res = await baseUrl.put(`${UserEndpoints.updateUser}/${userId}`, validated);
  return res.data;
};

export const userServices = {
  FetchAllUsers,
  AddNewUser,
  UpdateUserById,
};
