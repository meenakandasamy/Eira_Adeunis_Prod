// src/pages/user/new-error-code.tsx

import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';
import { createFileRoute } from '@tanstack/react-router';

import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { useQueriesFn } from '@/utils/common/queryUtils';
import { AddErrorCode,FetchAllErrorCodes } from '@/integrations/Services/errorcodeService';
import { ErrorCodeQuery, errorCodeServices } from '@/integrations/Services/errorcodeService';
import { useMutationFn } from '@/utils/common/queryUtils';
import type { ErrorCodeDTO } from '@/modal/errorcodeDTO';
import type { BaseProps } from '@/types/common';

interface Props extends BaseProps {}

interface ErrorCode {
  countryId: number;
  customerName?: string;
}

interface Category {
  categoryId: number;
  equipmentCategory?: string;
}

interface EquipmentType {
  equipmentTypeId: number;
  equipmentType?: string;
}
interface Status {
  statusId: number;
  label?: string;
}


export const Route = createFileRoute('/user/new-error-code')({
  component: NewErrorCodePage,
});
export default function NewErrorCodePage(props: Props) {
  const router = useRouter();
 const defaultValues = {
  errorCode: '',
  customerName: '',
  equipmentCategory: '',
  equipmentType: '',
  Description: '',
  ErrorMessage: '',
  ErrorType: '',
  Priority: '',
  ApprovedBy: '',
  status: '',
  action: '',
};
  const [errorCodes, setErrorCodes] = useState<ErrorCode[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [statusList, setStatusList] = useState<Status[]>([]);
    const [edit, setEdit] = useState<boolean>(false);
  const [equipmentTypeList, setEquipmentTypeList] = useState<EquipmentType[]>([]);
   const [formFields, setFormFields] = useState<any>(defaultValues);

  const { isLoading } = useQueriesFn([
    {
      queryKey: ErrorCodeQuery.GET_ALL_ERROR_CODES,
      api: errorCodeServices.FetchAllErrorCodes,
      setState: setErrorCodes,
    },
    {
      queryKey: ErrorCodeQuery.GET_ALL_CATEGORIES,
      api: errorCodeServices.FetchCategoryListByCustomerId,
      setState: setCategoryList,
    },
    {
      queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES,
      api: errorCodeServices.FetchAllEquipmentTypeList,
      setState: setEquipmentTypeList,
    },
     {
      queryKey: ErrorCodeQuery. GET_ALL_ERROR_STATUS_LIST,
      api: errorCodeServices.FetchAllErrorStatusList,
      setState: setStatusList,
    },
  ]);
    const postMutation = useMutationFn(
    AddErrorCode,
  ErrorCodeQuery.GET_ALL_ERROR_CODES,
  );

function onSubmit(data: any): void {
   const categoryIds= categoryList.find((category) => category.equipmentCategory === data.equipmentCategory)?.categoryId ?? 0;
   const equipmentTypeId = equipmentTypeList.find((equipment) => equipment.equipmentType === data.equipmentType)?.equipmentTypeId ?? 0;
   const statusId = statusList.find((status) => status.label === data.status)?.statusId ?? 0;
  const payload: ErrorCodeDTO = {
   
categoryId: categoryIds,
    equipmentTypeId:equipmentTypeId,
    status: statusId ,
    createdBy: '3',
    errorCode: data.errorCode ?? '',
    priority: data.Priority  === 'High' ? 3 : data.Priority === 'Medium' ? 2 : 1, // Assuming priority is a number
    customerIds: [1], // or fetch dynamically
    approvedBy: data.ApprovedBy ?? '',
    description: data.Description ?? '',
    errorMessage: data.ErrorMessage ?? '',
    messageType: data.ErrorType ?? '',
  };

  console.log('✅ Payload for API:', payload);

  postMutation.mutate(
    [payload],
    {
      onSuccess: () => {
        toast.success('Error Code added successfully!');
        setFormFields(defaultValues);
        router.navigate({ to: '/user/errorCode' });
      },
      onError: (error: any) => {
        toast.error(`Failed to add Error Code: ${error.message || error}`);
      },
    }
  );
}

const fields: Array<Field> = [
    {
      name: 'errorCode',
      label: 'Error Code',
      type: 'text',
      placeholder: 'Error Code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'customerName',
      label: 'Customer Name',
      type: 'select',
      placeholder: 'Customer Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'equipmentCategory',
      label: 'Equipment Category',
      type: 'select',
      placeholder: 'Equipment Category',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'equipmentType',
      label: 'Equipment Type',
      type: 'select',
      placeholder: 'Equipment Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'Description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'ErrorMessage',
      label: 'Error Message ',
      type: 'text',
      placeholder: 'Error Message ',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'ErrorType',
      label: 'Error Type',
      type: 'text',
      placeholder: 'Error Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'Priority',
      label: 'Priority ',
      type: 'select',
      placeholder: 'address',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'ApprovedBy',
      label: 'Approved By',
      type: 'text',
      placeholder: 'Approved By',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Status ',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];
  const options = {
    // status: [
    //   'Active',
    //   'In Active',
     
    // ],
    Priority: [
      'High',
      'Medium',
        'Low',
     
    ],
  //  subscriptionName: Subscription.map((vendor) => vendor.subscriptionName),
    // country: countrytype.map((country) => country.countryName),
     customerName: errorCodes.map((customer) => customer.customerName),
     equipmentCategory:categoryList.map((category) => category.equipmentCategory),
    equipmentType: equipmentTypeList.map((equipment) => equipment.equipmentType),
    status: statusList.map((status) => status.label),
  };

const handleClose = () => {
  setEdit(false); // Exit edit mode
  setFormFields(defaultValues); // Reset the form
 // setProductToDeleteId(null); // Clear any selected deletion ID
 // setShowDeleteConfirm(false); // Close the delete confirmation modal

  // ✅ Navigate to error code list page
  router.navigate({ to: '/user/errorCode' });
};
 const formStyles = {
    label: 'text-sm font-bold text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  };

  if (isLoading) return <Loader />;

  return (
    <div className="p-4">
      {/* <CustomForm
        initialValues={defaultValues}
        submitFunction={handleSubmit}
        onClose={() => router.navigate({ to: '/user/errorCode' })}
        fields={fields}
        options={options}
        label="Create New Error Code"
        buttonLabel="Submit"
      /> */}
       <CustomForm
        initialValues={formFields}
        submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
        onClose={handleClose}
        fields={fields}
        options={options}
        styles={formStyles}
        label={edit ? 'Update Customer Details' : 'Create New Customer'}
        buttonLabel={edit ? 'Update' : 'Submit'}
      />
    </div>
  );
}
