import { useState } from 'react';
import { toast } from 'sonner';
import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useQueriesFn, useMutationFn } from '@/utils/common/queryUtils';
import {
  FetchAllstatuss,
  FetchAllStatusValues,
  UpdatestatusById,
  statusQuery,
} from '@/integrations/Services/statusService';

import {
  FetchAllCustomerr,
  commonQuery,
} from '@/integrations/Services/commonService';

import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';

import type { Field } from '@/types/form';
import type { statusDTO, statusUpdateDTO } from '@/modal/statusDTO';

interface customerData {
  customerId: number;
  customerName?: string;
}

export const Route = createFileRoute('/user/statusConfiguration')({
  component: StatusConfiguration,
});

function StatusConfiguration(): JSX.Element {
  const defaultValues = {
    statusMasterName: '',
    customerName: '',
    status: '',
    statusMasterId: '',
  };

  const [tableData, setTableData] = useState<any[]>([]);
  const [formFields, setFormFields] = useState(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);

  const [customerList, setCustomerList] = useState<customerData[]>([]);
  const [statusOptions, setStatusOptions] = useState<string[]>([]);

  const navigate = useNavigate(); // 👈 for routing on cancel

const handleCreateClick = () => {
  navigate({ to: '/user/new-status' });
};

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: statusQuery.GET_ALL_STATUS,
      api: FetchAllstatuss,
      setState: setTableData,
    },
    {
      queryKey: statusQuery.GET_ALL_STATUS_VALUES,
      api: FetchAllStatusValues,
      setState: (data) => {
        const labels = data.map((s: any) => s.label);
        setStatusOptions(labels);
      },
    },
    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: FetchAllCustomerr,
      setState: setCustomerList,
    },
  ]);

  const putMutation = useMutationFn(UpdatestatusById, statusQuery.GET_ALL_STATUS);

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
 const handleOpen = () => {
     navigate({ to: '/user/new-status' });
      setFormFields(defaultValues);
      setEdit(true);
      setIsOpen(true);
    
  };

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      const customer = customerList.find((c) => c.customerId === row.customerId);
      const formData = {
        ...row,
        customerName: customer?.customerName || '',
        status: row.status === 1 || row.status === 'Active' ? 'Active' : 'Inactive',
        statusMasterId: row.statusMasterId || row.id || '',
      };
      setFormFields(formData);
      setEdit(true);
      setIsOpen(true);
    }
  };

 const onUpdate = (data: statusUpdateDTO) => {
  const customer = customerList.find((c) => c.customerName === data.customerName);
  if (!customer) {
    toast.error("Invalid customer selected");
    return;
  }

  const payload: statusUpdateDTO = {
    statusMasterId: data.statusMasterId,
    statusMasterName: data.statusMasterName || '', // ✅ Must be present and string
    customerId: customer.customerId,               // ✅ Required and number
    status: data.status?.toLowerCase() === 'active' ? 1 : 0, // ✅ Number
    lastUpdatedBy: '2',
  };

  console.log("Update payload:", payload);

  putMutation.mutate(
    {
      StatusId: data.statusMasterId?.toString() || '',
      Status: payload,
    },
    {
      onSuccess: () => {
        toast.success('Status updated successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to update status: ${error.message || error}`);
      },
    }
  );
};

  if (isLoading) return <Loader />;
  if (isError)
    return <div className="text-center mt-10">Something went wrong...</div>;
const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  return (
    <div className="p-4">
  

      <CustomTable
        headcells={[
          { id: 'statusMasterName', label: 'Status Name', view: true },
          { id: 'customerName', label: 'Customer', view: true },
          { id: 'status', label: 'Status', view: true },
          { id: 'action', label: 'Action', view: true },
        ]}
        rows={tableData}
        functions={allFunctions}
        pageName="Status Configuration"
        access={{ hasCreateAccess: true, hasUpdateAccess: true }}
        hide={{ filter: false, hidden: false, download: false }}
      />

      {isOpen && (
        <div className="fixed inset-0 flex  justify-center">
          <div
           // className="absolute inset-0 bg-black opacity-50"
            onClick={() => setIsOpen(false)}
          />
            <CustomForm
              initialValues={formFields}
              submitFunction={onUpdate}
              onClose={() => {
                setIsOpen(false);
                navigate({ to: '/user/statusConfiguration' }); // 👈 navigate on cancel
              }}
              fields={fields}
              options={options}
              //styles={formStyles}
              label="Update Status"
              buttonLabel="Update"
            />
        </div>
      )}
    </div>
  );
}

const inputStyles = {
  wrapper: 'flex flex-col gap-1',
  label: 'text-sm font-medium text-gray-500',
  input:
    'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
};

const formStyles = {
  label: 'text-sm font-bold text-black mb-1',
  container:
    'flex items-center justify-center min-h-screen p-4 overflow-auto',
 // form: 'w-full border rounded-xl p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
  submitButton: 'bg-blue-500 text-white py-1 px-2 rounded hover:bg-blue-600',
  cancelButton: 'bg-red-500 text-white py-1 px-2 rounded hover:bg-red-600',
};

export default StatusConfiguration;
