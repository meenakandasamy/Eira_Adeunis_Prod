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
  console.group("🧩 UpdateCustomerById Debug");
  console.log("📥 Raw update data:", data);

  try {
    // 🧹 Clean null / undefined logo path — always send empty string if missing
    const cleanedCustomer = {
      ...data.Customer,
      customerLogoPath:
        data.Customer.customerLogoPath && data.Customer.customerLogoPath.trim() !== ""
          ? data.Customer.customerLogoPath
          : "",
    };

    console.log("🧹 Cleaned update data:", cleanedCustomer);

    // ✅ Validate
    const parsedData = Validator.parse(CustomerUpdateSchema, cleanedCustomer);
    console.log("🧪 Validation result:", parsedData);

    if (!parsedData.success) {
      console.error("❌ Validation failed:");
      console.dir(parsedData.error, { depth: null });

      if (parsedData.error?.issues) {
        parsedData.error.issues.forEach((issue: any, i: number) => {
          console.error(`🧱 Issue #${i + 1}:`, issue.path.join('.'), "-", issue.message);
        });
      }

      throw new Error("Customer update validation failed. See console for details.");
    }

    console.log("✅ Validation passed:", parsedData.data);

    // 🚀 API call
    const response = await baseUrl.put(
      `${CustomerEndpoints.updateCustomer}/${data.CustomerId}`,
      parsedData.data
    );

    console.log("📤 API response:", response.data);
    console.groupEnd();
    return response.data;

  } catch (error: any) {
    console.error("🔥 Error in UpdateCustomerById:", error);
    console.groupEnd();
    throw error;
  }
};


export const AddNewCustomer = async (data: { customer: CustomerDTO }) => {
  console.group("🧩 AddNewCustomer Debug");
  console.log("📥 Raw customer data:", data.customer);

  try {
    // 🧹 Clean null / undefined logo path
    const cleanedCustomer = {
      ...data.customer,
      customerLogoPath:
        data.customer.customerLogoPath === null ||
        data.customer.customerLogoPath === undefined
          ? ""
          : data.customer.customerLogoPath,
    };

    console.log("🧹 Cleaned customer data:", cleanedCustomer);

    // ✅ Validate
    const parsedData = Validator.parse(CustomerSaveSchema, cleanedCustomer);
    console.log("🧪 Validation result:", parsedData);

    if (!parsedData.success) {
      console.error("❌ Validation failed:");
      console.dir(parsedData.error, { depth: null });

      if (parsedData.error?.issues) {
        parsedData.error.issues.forEach((issue: any, i: number) => {
          console.error(`🧱 Issue #${i + 1}:`, issue.path.join('.'), "-", issue.message);
        });
      }

      throw new Error("Customer validation failed. See console for details.");
    }

    console.log("✅ Validation passed:", parsedData.data);

    // 🚀 API call
    const response = await baseUrl.post(
      `${CustomerEndpoints.addCustomer}`,
      parsedData.data
    );

    console.log("📤 API response:", response.data);
    console.groupEnd();
    return response.data;

  } catch (error: any) {
    console.error("🔥 Error in AddNewCustomer:", error);
    console.groupEnd();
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