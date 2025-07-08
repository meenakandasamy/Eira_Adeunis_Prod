// src/pages/user/new-status.tsx
import { useState } from 'react';
import { useRouter, createFileRoute } from '@tanstack/react-router';
import { toast } from 'sonner';

import { useQueriesFn, useMutationFn } from '@/utils/common/queryUtils';
import {
  AddNewstatus,
  FetchAllStatusValues,
  statusQuery,
} from '@/integrations/Services/statusService';
import { FetchAllCustomerr, commonQuery } from '@/integrations/Services/commonService';

import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';

import type { Field } from '@/types/form';
import type { statusDTO } from '@/modal/statusDTO';

interface customerData {
  customerId: number;
  customerName?: string;
}

export const Route = createFileRoute('/user/new-status')({
  component: NewStatus,
});

function NewStatus(): JSX.Element {
  const router = useRouter();

  const defaultValues = {
    statusMasterName: '',
    customerName: '',
    status: '',
  };

  const [formFields, setFormFields] = useState(defaultValues);
  const [customerList, setCustomerList] = useState<customerData[]>([]);
  const [statusOptions, setStatusOptions] = useState<string[]>([]);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: statusQuery.GET_ALL_STATUS_VALUES,
      api: FetchAllStatusValues,
      setState: (data: any[]) => {
        setStatusOptions(data.map((s) => s.label));
      },
    },
    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: FetchAllCustomerr,
      setState: setCustomerList,
    },
  ]);

  const postMutation = useMutationFn(AddNewstatus, statusQuery.GET_ALL_STATUS);

  const onSubmit = (data: statusDTO) => {
    const customer = customerList.find((c) => c.customerName === data.customerName);
    const payload = {
      ...data,
      customerId: customer?.customerId || 0,
      status: data.status === 'Active' ? 1 : 0,
      createdBy: '2',
    };

    postMutation.mutate(
      { Status: payload },
      {
        onSuccess: () => {
          toast.success('Status created successfully!');
          router.navigate({ to: '/user/statusConfiguration' });
        },
        onError: (error: any) => {
          toast.error(`Failed to create status: ${error.message || error}`);
        },
      }
    );
  };

  const fields: Field[] = [
    {
      name: 'statusMasterName',
      label: 'Status Master Name',
      type: 'text',
      placeholder: 'Enter status name',
      styles: inputStyles,
    },
    {
      name: 'customerName',
      label: 'Customer Name',
      type: 'select',
      placeholder: 'Select customer',
      styles: inputStyles,
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Select status',
      styles: inputStyles,
    },
  ];

  const options = {
    customerName: customerList.map((c) => c.customerName || ''),
    status: statusOptions,
  };

  if (isLoading) return <Loader />;
  if (isError) return <div className="text-center mt-10">Something went wrong...</div>;

  return (
    <div className="p-4">
      <CustomForm
        initialValues={formFields}
        submitFunction={onSubmit}
        onClose={() => router.navigate({ to: '/user/statusConfiguration' })}
        fields={fields}
        options={options}
        styles={formStyles}
        label="Create New Status"
        buttonLabel="Submit"
      />
    </div>
  );
}

const inputStyles = {
  wrapper: 'flex flex-col gap-1',
  label: 'text-sm font-medium text-gray-500',
  input: 'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
};

const formStyles = {
  label: 'text-sm font-bold text-black mb-1',
  container: 'flex items-center justify-center min-h-screen p-4 overflow-auto',
  form: 'w-[90%] md:w-[70%] border rounded-xl p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
  submitButton: 'bg-blue-500 text-white py-1 px-2 rounded hover:bg-blue-600',
  cancelButton: 'bg-red-500 text-white py-1 px-2 rounded hover:bg-red-600',
};

export default NewStatus;
