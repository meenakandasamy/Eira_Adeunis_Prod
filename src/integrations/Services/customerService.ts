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
  Deletelogo= import.meta.env.VITE_CUSTOMER_DELETE_LOGO,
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
    const cleanedCustomer = {
      ...data.Customer,
      customerLogoPath:
        data.Customer.customerLogoPath && data.Customer.customerLogoPath.trim() !== ""
          ? data.Customer.customerLogoPath
          : "",
    };

    const parsedData = Validator.parse(CustomerUpdateSchema, cleanedCustomer);
    if (!parsedData.success) {
      throw new Error("Customer update validation failed. See console for details.");
    }

    const response = await baseUrl.put(
      `${CustomerEndpoints.updateCustomer}/${data.CustomerId}`,
      parsedData.data
    );
    return response.data;

  } catch (error: any) {
    throw error;
  }
};


export const AddNewCustomer = async (data: { customer: CustomerDTO }) => {

  try {
    const cleanedCustomer = {
      ...data.customer,
      customerLogoPath:
        data.customer.customerLogoPath === null ||
        data.customer.customerLogoPath === undefined
          ? ""
          : data.customer.customerLogoPath,
    };


    const parsedData = Validator.parse(CustomerSaveSchema, cleanedCustomer);

    if (!parsedData.success) {
      throw new Error("Customer validation failed. See console for details.");
    }
    const response = await baseUrl.post(
      `${CustomerEndpoints.addCustomer}`,
      parsedData.data
    );
    return response.data;

  } catch (error: any) {
    throw error;
  }
};

export const Deletelogo= async (data: { customerId: CustomerDTO }) => {
  try {
    const response = await baseUrl.delete(
      `${CustomerEndpoints.Deletelogo}/${data.customerId}`,
    );
    return response.data;

  } catch (error: any) {
    console.error("🔥 Error in AddNewCustomer:", error);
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
  FetchCompanybyId,
  Deletelogo

};