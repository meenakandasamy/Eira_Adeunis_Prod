// src/routes/forgot-password.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { forgotPassword } from '@/integrations/Services/auth'; // ✅ Import the function
import { toast } from 'sonner'
export const Route = createFileRoute('/changePassword')({
  component: changePasswordPage,
});
import { Authform } from '@/components/form/Authform';
function changePasswordPage() {
  const navigate = useNavigate();
const [edit, setEdit] = useState<boolean>(false)
  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[1000px]  border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  }
 const fields = [

    {
      name: 'newPassword',
      label: '',
      type: 'text',
      placeholder: 'New Password',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
 

  ]
  const defaultValues = {
 newPassword: '',
    confirmPassword: '',
    status: 'Active',
    
  }
   const [formFields, setFormFields] = useState<any>(defaultValues)
   function onSubmit(data: any): void {
    console.log(data,"data");
    
   }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
     <Authform
                initialValues={formFields}
                submitFunction={(data) =>
                   onSubmit(data)
                }
                extendeddata={'Welcome to a fresh start. Your new password is your ticket to a world of security and possibility.'}
                fields={fields}
             
                styles={formStyles}
                label={ 'Change Password'}
                buttonLabel={ 'Submit'}
              />
    </div>
  );
}
