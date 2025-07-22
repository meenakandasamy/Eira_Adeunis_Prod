import { useState } from 'react';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { toast } from 'sonner';
import { createFileRoute } from '@tanstack/react-router';

import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { useQueriesFn, useMutationFn } from '@/utils/common/queryUtils';
import {
  AddErrorCode,
  // UpdateErrorCode,
  errorCodeServices,
  ErrorCodeQuery,
} from '@/integrations/Services/errorcodeService';

export const Route = createFileRoute('/user/new-error-code')({
  component: NewErrorCodePage,
});
  const User=sessionStorage.getItem("userId")
const defaultValues = {
  id: undefined,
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
};

function NewErrorCodePage() {
  const router = useRouter();
  const { location } = useRouterState();
  const passedState = location.state as { formFields?: any; isEdit?: boolean } ?? {};

  const [edit] = useState<boolean>(!!passedState?.isEdit);
  const [formFields, setFormFields] = useState<any>(passedState?.formFields || defaultValues);

  const [errorCodes, setErrorCodes] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [statusList, setStatusList] = useState<any[]>([]);
  const [equipmentTypeList, setEquipmentTypeList] = useState<any[]>([]);

  const { isLoading } = useQueriesFn([
    { queryKey: ErrorCodeQuery.GET_ALL_ERROR_CODES, api: errorCodeServices.FetchAllErrorCodes, setState: setErrorCodes },
    { queryKey: ErrorCodeQuery.GET_ALL_CATEGORIES, api: errorCodeServices.FetchCategoryListByCustomerId, setState: setCategoryList },
    { queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES, api: errorCodeServices.FetchAllEquipmentTypeList, setState: setEquipmentTypeList },
    { queryKey: ErrorCodeQuery.GET_ALL_ERROR_STATUS_LIST, api: errorCodeServices.FetchAllErrorStatusList, setState: setStatusList },
  ]);

  const postMutation = useMutationFn(AddErrorCode, ErrorCodeQuery.GET_ALL_ERROR_CODES);
  // const updateMutation = useMutationFn(UpdateErrorCode, ErrorCodeQuery.GET_ALL_ERROR_CODES);

  const onSubmit = (data: any) => {
    const payload = mapToPayload(data);
    postMutation.mutate([payload], {
      onSuccess: () => {
        toast.success('Error Code added successfully!');
        router.navigate({ to: '/user/errorCode' });
      },
      onError: (err: any) => toast.error(err.message),
    });
  };

const onUpdate = (data: any) => {
  const payload = mapToPayload(data);
  console.log('🛠️ Simulated Update Payload:', payload);
  toast.success('Updated values captured (not saved)');
  router.navigate({ to: '/user/errorCode' });
};


  const mapToPayload = (data: any) => {
    return {
      id: data.id,
      categoryId: categoryList.find((c) => c.equipmentCategory === data.equipmentCategory)?.categoryId ?? 0,
      equipmentTypeId: equipmentTypeList.find((e) => e.equipmentType === data.equipmentType)?.equipmentTypeId ?? 0,
      status: statusList.find((s) => s.label === data.status)?.statusId ?? 0,
      createdBy: String(User),
      errorCode: data.errorCode,
      priority: data.Priority === 'High' ? 3 : data.Priority === 'Medium' ? 2 : 1,
      customerIds: [1],
      approvedBy: data.ApprovedBy,
      description: data.Description,
      errorMessage: data.ErrorMessage,
      messageType: data.ErrorType,
    };
  };

  const options = {
    Priority: ['High', 'Medium', 'Low'],
    customerName: errorCodes.map((c) => c.customerName),
    equipmentCategory: categoryList.map((c) => c.equipmentCategory),
    equipmentType: equipmentTypeList.map((e) => e.equipmentType),
    status: statusList.map((s) => s.label),
  };

  const fields = [
    { name: 'errorCode', label: 'Error Code', type: 'text' },
    { name: 'customerName', label: 'Customer Name', type: 'select' },
    { name: 'equipmentCategory', label: 'Equipment Category', type: 'select' },
    { name: 'equipmentType', label: 'Equipment Type', type: 'select' },
    { name: 'Description', label: 'Description', type: 'text' },
    { name: 'ErrorMessage', label: 'Error Message', type: 'text' },
    { name: 'ErrorType', label: 'Error Type', type: 'text' },
    { name: 'Priority', label: 'Priority', type: 'select' },
    { name: 'ApprovedBy', label: 'Approved By', type: 'text' },
    { name: 'status', label: 'Status', type: 'select' },
  ];

  if (isLoading) return <Loader />;

  return (
    <CustomForm
      initialValues={formFields}
      submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
      onClose={() => router.navigate({ to: '/user/errorCode' })}
      fields={fields}
      options={options}
      label={edit ? 'Update Error Code' : 'Create New Error Code'}
      buttonLabel={edit ? 'Update' : 'Submit'}
    />
  );
}