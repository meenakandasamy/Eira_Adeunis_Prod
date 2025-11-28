
import { baseUrl } from './baseUrl';
import type { UserDTO, UserUpdateDTO } from '@/modal/userDTO';
import { UserSaveSchema, UserUpdateSchema } from '@/Validation/Schema/Userscheme';
import { Validator } from '@/Validation/Schema/ValidatorData';
export enum UserQuery {
  GET_USERS_BY_CUSTOMER_ID = 'getUsersByCustomerId',
  GET_ALL_USER_ROLE = 'getAllUserRole',
  GET_ALL_SITE='getAllsiteList',
  GET_ALL_USERTYPE='getAllUserType',
  GET_ALL_SITEMAP='getAllsiteMap'
}

enum UserEndpoints {
    getAllsiteMap= import.meta.env.VITE_SITE_MAP_LIST_COMPANYID,
  getAllUsers = import.meta.env.VITE_GETALL_USER_CONFIGURATION,
    getAllUserType = import.meta.env.VITE_USER_TYPE,
    getCompanyById = import.meta.env.VITE_GETALL_USER_BY_COMPANYID,
    getAllRole = import.meta.env.VITE_USER_ROLE,
  saveUser = import.meta.env.VITE_USER_SAVE,
    getAllsiteList= import.meta.env.VITE_SITE_LIST_COMPANYID,
      getAcustomersiteList= import.meta.env.VITE_SITE_LIST_BY_CUSTOMERID,
  updateUser = import.meta.env.VITE_USER_UPDATE,
}
export const FetchAllUsers = async (Id:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllUsers}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};
export const FetchAllUserType = async (Id:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllUserType}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};

export const FetchAllUsersByCompanyId = async (Id:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getCompanyById}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};
export const FetchAllRole = async (Id:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllRole}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};



export const AddNewUser = async (data: { user: UserDTO}) => {
console.log(data,"klakld");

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
export const FetchAllsiteList = async (userId:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllsiteList}/${userId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};
export const FetchAllcustomersiteList = async (customerId:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAcustomersiteList}/${customerId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};
export const FetchAllSitemap = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${UserEndpoints.getAllsiteMap}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site Map:', error.message);
    throw error;
  }
};
export const userServices = {
  FetchAllUsers,
  FetchAllRole,
  FetchAllUserType,
  FetchAllsiteList,
  AddNewUser,
  UpdateUserById,
  FetchAllcustomersiteList,
  FetchAllUsersByCompanyId,
  FetchAllSitemap
};
