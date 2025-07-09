
import { baseUrl } from './baseUrl';
import type { UserDTO, UserUpdateDTO } from '@/modal/userDTO';
import { UserSaveSchema, UserUpdateSchema } from '@/Validation/Schema/Userscheme';
import { Validator } from '@/Validation/Schema/ValidatorData';
export enum UserQuery {
  GET_USERS_BY_CUSTOMER_ID = 'getUsersByCustomerId',
  GET_ALL_USER_ROLE = 'getAllUserRole',
}

enum UserEndpoints {
  getAllUsers = import.meta.env.VITE_GETALL_USER_CONFIGURATION,
    getAllRole = import.meta.env.VITE_USER_ROLE,
  saveUser = import.meta.env.VITE_USER_SAVE,
  updateUser = import.meta.env.VITE_USER_UPDATE,
}

const customerId = sessionStorage.getItem("customerId");


export const FetchAllUsers = async () => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllUsers}/${customerId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};
export const FetchAllRole = async () => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllRole}/${customerId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};



export const AddNewUser = async (data: { user: UserDTO}) => {

  try {
    const parsedData = Validator.parse(UserSaveSchema, data.user);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.post(
      `${UserEndpoints.saveUser}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};

export const UpdateUserById = async (data: {
  userId: string;
  user: UserUpdateDTO;
}) => {

  try {
    const parsedData = Validator.parse(UserUpdateSchema, data.user);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${UserEndpoints.updateUser}/${data.userId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Site:', error.message);
    throw error;
  }
};

export const userServices = {
  FetchAllUsers,
  FetchAllRole,
  AddNewUser,
  UpdateUserById,
};
