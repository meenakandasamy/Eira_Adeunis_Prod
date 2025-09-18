import { baseUrl } from './baseUrl';
import type {
  CustomerUpdateDTO,
  CustomerDTO,
} from '@/modal/customerDTO';
import {
  CustomerSaveSchema,
  CustomerUpdateSchema,
 
 
} from '@/Validation/Schema/Customerschema';
import { Validator } from '@/Validation/Schema/ValidatorData';

export enum CustomerQuery {
  GET_ALL_CUSTOMER = 'getAllCustomer',
  GET_ALL_SUBSCRIPTION = 'getAllSubscription',
  GET_Customer_BY_ID = 'getCustomerById',
}
enum CustomerEndpoints {
  getAllCustomer = import.meta.env.VITE_GETALL_CUSTOMER_CONFIGURATION,
    getAllCompany = import.meta.env.VITE_GETALL_CUSTOMER_BY_COMPANYID,
  getCustomerId = import.meta.env.VITE_GET_Customer_BY_ID,
  deleteCustomer = import.meta.env.VITE_DELETE_Customer_BY_ID,
  updateCustomer = import.meta.env.VITE_CUSTOMER_UPDATE,
  addCustomer = import.meta.env.VITE_CUSTOMER_SAVE,
   getAllSubscription = import.meta.env.VITE_GETALL_SUBSCRIPTION,

}


export const FetchAllCustomers = async (Id:any) => {
  try {
    const response = await baseUrl.get(`${CustomerEndpoints.getAllCustomer}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customers:', error.message);
    throw error;
  }
};

export const FetchCompanybyId = async (Id:any) => {
  try {
    const response = await baseUrl.get(`${CustomerEndpoints.getAllCompany}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customers:', error.message);
    throw error;
  }
};
export const FetchAllsSubscription = async () => {
  try {
    const response = await baseUrl.get(`${CustomerEndpoints.getAllSubscription}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customers:', error.message)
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
    const parsedData = Validator.parse(CustomerUpdateSchema, data.Customer);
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


export const AddNewCustomer = async (data: { customer: CustomerDTO}) => {
  console.log(data);
  
  try {


    const parsedData = Validator.parse(CustomerSaveSchema, data.customer);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.post(
      `${CustomerEndpoints.addCustomer}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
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
  FetchCompanybyId

};