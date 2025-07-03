import { baseUrl } from './baseUrl';
import type {
  CustomerUpdateDTO,
  CustomerDTO,
} from '@/modal/customerDTO';
import {
  CustomerSaveSchema,
  CustomerUpdateSchema,
 
} from '@/Validation/Schema/Customerschema';
// import { Validator } from '@/Validation/Schema';

export enum CustomerQuery {
  GET_ALL_CUSTOMER = 'getAllCustomer',
  GET_Customer_BY_ID = 'getCustomerById',
}
enum CustomerEndpoints {
  getAllCustomer = import.meta.env.VITE_GETALL_CUSTOMER_CONFIGURATION,
  getCustomerId = import.meta.env.VITE_GET_Customer_BY_ID,
  deleteCustomer = import.meta.env.VITE_DELETE_Customer_BY_ID,
  updateCustomer = import.meta.env.VITE_UPDATE_WAREHOUES_BY_ID,
  addCustomer = import.meta.env.VITE_ADD_Customer,

}
const id =2
export const FetchAllCustomers = async () => {
  try {
    const response = await baseUrl.get(`${CustomerEndpoints.getAllCustomer}/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customers:', error.message);
    throw error;
  }
};
export const FetchCustomerOrderById = async (data: { CustomerId: string }) => {
  try {
    const response = await baseUrl.get(
      `${CustomerEndpoints.getCustomerId}/${data.CustomerId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customer by id:', error.message);
    throw error;
  }
};
export const UpdateCustomerById = async (data: {
  
  
  CustomerId: string;
  Customer: CustomerUpdateDTO;
}) => {
 
  
  
  try {
    const parsedData = (CustomerUpdateSchema, data.Customer);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${CustomerEndpoints.updateCustomer}/${data.CustomerId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Customer:', error.message);
    throw error;
  }
};

export const AddNewCustomer = async (data: { Customer: CustomerDTO }) => {
  try {
    const parsedData = (CustomerSaveSchema, data.Customer);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.post(
      `${CustomerEndpoints.addCustomer}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Customer:', error.message);
    throw error;
  }
};
export const DeleteCustomerById = async (data: { CustomerId: string }) => {
  try {
    const response = await baseUrl.delete(
      `${CustomerEndpoints.deleteCustomer}/${data.CustomerId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error deleting Customer:', error.message);
    throw error;
  }
};

export const customerServices = {
  FetchAllCustomers,
  FetchCustomerOrderById,
  AddNewCustomer,
  UpdateCustomerById,
  DeleteCustomerById,

};