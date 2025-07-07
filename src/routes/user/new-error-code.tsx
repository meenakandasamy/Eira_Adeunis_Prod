import { useNavigate, createFileRoute } from '@tanstack/react-router';
import { useMutationFn } from '@/utils/common/queryUtils';
// import { AddNewErrorCode } from '@/integrations/Services/errorCodeService';
import { CustomForm } from '@/components/form/customForm';
import { toast } from 'sonner';

function NewErrorCodePage() {
  const navigate = useNavigate();

  const defaultValues = {
    errorCode: '',
    description: '',
    status: '',
  };

  // const mutation = useMutationFn(AddNewErrorCode, 'GET_ALL_CUSTOMERS');

  const handleSubmit = (data: any) => {
    const payload = {
      ...data,
      createdBy: '5',
      status: data.status === 'Active' ? 1 : 0,
    };

    mutation.mutate(
      { errorCode: payload },
      {
        onSuccess: () => {
          toast.success('Error code created!');
          navigate({ to: '/user/errorCode' });
        },
        onError: (err: any) => {
          toast.error(`Error: ${err.message}`);
        },
      }
    );
  };

  const fields = [
    { name: 'errorCode', label: 'Error Code', type: 'text', placeholder: 'Enter Error Code' },
    { name: 'description', label: 'Description', type: 'text', placeholder: 'Enter Description' },
    { name: 'status', label: 'Status', type: 'select', placeholder: 'Select Status' },
  ];

  const options = {
    status: ['Active', 'Inactive'],
  };

  const styles = {
    label: 'text-sm font-bold text-black mb-1',
    container: 'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[60%] border rounded-xl p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
    submitButton: 'bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700',
    cancelButton: 'bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500',
  };

  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold text-center mb-4">New Error Code</h2>
      <CustomForm
        initialValues={defaultValues}
        submitFunction={handleSubmit}
        onClose={() => navigate({ to: '/user/errorCode' })}
        fields={fields}
        options={options}
        styles={styles}
        label="Create New Error Code"
        buttonLabel="Submit"
      />
    </div>
  );
}

export const Route = createFileRoute('/user/new-error-code')({
  component: NewErrorCodePage,
});
