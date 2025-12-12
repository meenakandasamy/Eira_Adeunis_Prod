// src/routes/signup.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  signupUser,
  fetchUserTypes,
  fetchSubscriptionList,
} from '@/integrations/Services/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const Route = createFileRoute('/signup')({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    emailId: '',
    mobileNo: '',
    customerName: '',
    subscriptionId: '',
      userTypeId: '',        
    agreed: false,
  });

  const [errors, setErrors] = useState<any>({});
  const [userTypes, setUserTypes] = useState<any[]>([]);

useEffect(() => {
  const loadUserTypes = async () => {
    try {
      const data = await fetchUserTypes();
      setUserTypes(data || []);
    } catch (err) {
      console.log("UserType Fetch Error:", err);
      toast.error("Failed to load user types");
    }
  };

  loadUserTypes();
}, []);

  const handleChange = (key: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev: any) => ({ ...prev, [key]: '' })); // remove error while typing
  };

  const validateForm = () => {
    const newErrors:any = {};

    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!form.emailId.trim()) newErrors.emailId = "Email is required";
    if (!form.userTypeId) newErrors.userTypeId = "User type is required";


    if (!form.mobileNo.trim()) newErrors.mobileNo = "Mobile number is required";

    // ✅ Mobile validation (any country code allowed, last 10 digits rule)
    const cleaned = form.mobileNo.replace(/[^\d]/g, "");
    if (cleaned.length < 10) {
      newErrors.mobileNo = "Mobile number must contain at least 10 digits";
    } else if (cleaned.slice(-10).length !== 10) {
      newErrors.mobileNo = "Mobile number must contain exactly 10 digits";
    }

    if (!form.customerName.trim())
      newErrors.customerName = "Customer name is required";

    if (!form.agreed) newErrors.agreed = "You must accept terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the highlighted errors");
      return;
    }

    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        emailId: form.emailId,
        mobileNo: form.mobileNo,
        customerName: form.customerName,
        domain: 'https://inspirece.com/adeuniseira/',
userTypeId: Number(form.userTypeId), 
 subscriptionId: Number(form.subscriptionId),
      };

     const data= await signupUser(payload);

      toast.success("Signup successful!");
      navigate({ to: '/login' });

 } catch (err: any) {
  console.log("SignupPage Catch Error:", err);

  const backendMessage = err.message || "Signup failed";

  toast.error(backendMessage);

  if (backendMessage.toLowerCase().includes("customer")) {
    setErrors((prev: any) => ({ ...prev, customerName: backendMessage }));
  }
}


  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow max-w-md w-full">
        <h2 className="text-lg font-semibold text-center mb-4">
          Start your journey with us. Please Register!
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>

          {/* First Name */}
          <div>
            <Input
              placeholder="First Name"
              value={form.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
            />
            {errors.firstName && (
              <p className="text-red-600 text-xs mt-1">{errors.firstName}</p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <Input
              placeholder="Last Name"
              value={form.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
            />
            {errors.lastName && (
              <p className="text-red-600 text-xs mt-1">{errors.lastName}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <Input
              placeholder="Email ID"
              type="email"
              value={form.emailId}
              onChange={(e) => handleChange('emailId', e.target.value)}
            />
            {errors.emailId && (
              <p className="text-red-600 text-xs mt-1">{errors.emailId}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <Input
              placeholder="Mobile Number"
              value={form.mobileNo}
              onChange={(e) => handleChange('mobileNo', e.target.value)}
            />
            {errors.mobileNo && (
              <p className="text-red-600 text-xs mt-1">{errors.mobileNo}</p>
            )}
          </div>

           {/* User Type Dropdown */}
<div>
  <Select
    onValueChange={(value) => handleChange("userTypeId", value)}
  >
    <SelectTrigger className="w-full">
      <SelectValue placeholder="Select User Type" />
    </SelectTrigger>

    <SelectContent>
      {userTypes.length > 0 ? (
        userTypes.map((type: any) => (
          <SelectItem key={type.userTypeId} value={String(type.userTypeId)}>
            {type.userTypeName}
          </SelectItem>
        ))
      ) : (
        <p className="text-center text-gray-500 text-sm py-2">No user types found</p>
      )}
    </SelectContent>
  </Select>

  {errors.userTypeId && (
    <p className="text-red-600 text-xs mt-1">{errors.userTypeId}</p>
  )}
</div>



          {/* Customer Name */}
          <div>
            <Input
              placeholder="Customer Name"
              value={form.customerName}
              onChange={(e) => handleChange('customerName', e.target.value)}
            />
            {errors.customerName && (
              <p className="text-red-600 text-xs mt-1">{errors.customerName}</p>
            )}
          </div>

          {/* Terms */}
          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id="terms"
              checked={form.agreed}
              onChange={(val) => handleChange('agreed', val)}
            />
            <label
              htmlFor="terms"
              className="text-sm text-gray-700 hover:underline cursor-pointer"
              onClick={() => handleChange('agreed', !form.agreed)}
            >
              Terms and Conditions
            </label>
          </div>
          {errors.agreed && (
            <p className="text-red-600 text-xs">{errors.agreed}</p>
          )}

          <div className="text-sm text-center">
            <button
              type="button"
              onClick={() => navigate({ to: '/login' })}
              className="text-blue-700 underline"
            >
              Already have an account? Sign in
            </button>
          </div>

          <Button
            type="submit"
            className="w-full mt-2 bg-blue-900 hover:bg-blue-800 text-white"
          >
            Sign Up
          </Button>
        </form>

        <p className="text-center text-sm mt-4 text-gray-500">
          Copyright ©{' '}
          <a className="text-blue-700 hover:underline" target="_blank" rel="noreferrer">
            Webdyn
          </a>{' '}
          2025.
        </p>
      </div>
    </div>
  );
}
