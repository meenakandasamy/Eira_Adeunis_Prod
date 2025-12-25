import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { PassEncrypt } from '@/utils/security/PassEncrypt';
import { toast } from 'sonner';
import { useMutationFn } from '@/utils/common/queryUtils';
import { Authform } from '@/components/form/Authform';
import { UpdateChangepassword, AlarmQuery } from '@/integrations/Services/changePassword';

export const Route = createFileRoute('/resetpassword')({
  component: changePasswordPage,
});

function changePasswordPage() {
  const navigate = useNavigate();

  const defaultValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [tobackend, setTobackend] = useState<boolean>(false);

  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container: 'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[1000px] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
    submitButton: 'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton: 'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  };

  // Updated field names to match backend payload
  const fields = [
    {
      name: 'oldPassword',
      label: '',
      type: 'text',
      placeholder: 'Old Password',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input: 'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'newPassword',
      label: '',
      type: 'text',
      placeholder: 'New Password',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input: 'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'confirmPassword',
      label: '',
      type: 'text',
      placeholder: 'Confirm Password',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input: 'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];

  const postMutation = useMutationFn(
    UpdateChangepassword,
    AlarmQuery.GET_CHNAGE_PASSWORD
  );

function onSubmit(data: any): void {
  setTobackend(true);

  // 1️⃣ Required field validation FIRST
  if (!data.oldPassword || !data.newPassword || !data.confirmPassword) {
    toast.error('All fields are required!');
    setTobackend(false);
    return;
  }

  // 2️⃣ New Password matches Confirm Password
  if (data.newPassword !== data.confirmPassword) {
    toast.error('New Password and Confirm Password do not match!');
    setTobackend(false);
    return;
  }

  // 3️⃣ Old and New passwords cannot be the same
  if (data.oldPassword === data.newPassword) {
    toast.error('Old Password and New Password cannot be the same!');
    setTobackend(false);
    return;
  }

  // 4️⃣ Encrypt passwords
  const encryptedOld = PassEncrypt(data.oldPassword);
  const encryptedNew = PassEncrypt(data.newPassword);

  const payload = {
    oldPassword: encryptedOld,
    newPassword: encryptedNew,
  };

  postMutation.mutate(
    {
      changepassword: payload,
      changepasswordId: sessionStorage.getItem('userId'),
    },
    {
      onSuccess: () => {
        toast.success('Password Changed successfully!');
        setFormFields(defaultValues);
        navigate({ to: '/login' });
        setTobackend(false);
      },
      onError: (error: any) => {
        const msg =
          error?.response?.data ||
          error?.message ||
          'Failed to update password';

        toast.error(msg);
        setTobackend(false);
      },
    }
  );
}


  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <Authform
        initialValues={formFields}
        submitFunction={(data) => onSubmit(data)}
        extendeddata={
          'Welcome to a fresh start. Your new password is your ticket to a world of security and possibility.'
        }
        fields={fields}
        styles={formStyles}
        label={'Reset Password'}
        buttonLabel={tobackend === true ? 'Submitting...' : 'Submit'}
      />
    </div>
  );
}