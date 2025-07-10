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
    userTypeId: '', // string for Select
    subscriptionId: '',
    agreed: false,
  });

  const [userTypes, setUserTypes] = useState<{ id: number; userType: string }[]>(
    []
  );
  const [subscriptions, setSubscriptions] = useState<
    { id: number; subscriptionType: string }[]
  >([]);

  const handleChange = (key: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    fetchUserTypes().then(setUserTypes).catch(console.error);
    fetchSubscriptionList().then(setSubscriptions).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.agreed) {
      alert('You must agree to the terms and conditions');
      return;
    }

    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        emailId: form.emailId,
        mobileNo: form.mobileNo,
        customerName: form.customerName,
        domain: 'https://inspirece.com/saas/',
        userTypeId: Number(form.userTypeId),
        subscriptionId: Number(form.subscriptionId),
      };

      await signupUser(payload);
      alert('Signup successful!');
      navigate({ to: '/login' });
    } catch (err: any) {
      alert(err.message || 'Signup failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow max-w-md w-full">
        <h2 className="text-lg font-semibold text-center mb-4">
          Start your journey with us. Please Register!
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            placeholder="First Name"
            value={form.firstName}
            onChange={(e) => handleChange('firstName', e.target.value)}
            required
          />
          <Input
            placeholder="Last Name"
            value={form.lastName}
            onChange={(e) => handleChange('lastName', e.target.value)}
            required
          />
          <Input
            placeholder="Email ID"
            type="email"
            value={form.emailId}
            onChange={(e) => handleChange('emailId', e.target.value)}
            required
          />
          <Input
            placeholder="Mobile Number"
            value={form.mobileNo}
            onChange={(e) => handleChange('mobileNo', e.target.value)}
            required
          />
          <div className="w-full">
            <Select
              value={form.userTypeId}
              onValueChange={(val) => handleChange('userTypeId', val)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select User Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">OEM</SelectItem>
                <SelectItem value="2">End User</SelectItem>
                <SelectItem value="3">IPP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full">
            <Select
              value={form.subscriptionId}
              onValueChange={(val) => handleChange('subscriptionId', val)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Ticketing</SelectItem>
                <SelectItem value="2">Monitoring</SelectItem>
                <SelectItem value="3">Ticketing and Monitoring</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Input
            placeholder="Customer Name"
            value={form.customerName}
            onChange={(e) => handleChange('customerName', e.target.value)}
            required
          />

          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id="terms"
              checked={form.agreed}
              onCheckedChange={(val) => handleChange('agreed', !!val)}
            />
            <label
              htmlFor="terms"
              className="text-sm text-gray-700 hover:underline cursor-pointer"
            >
              Terms and Conditions
            </label>
          </div>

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
          <a
            href="https://inspire-ce.com"
            className="text-blue-700 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Inspire-ce.com
          </a>{' '}
          2025.
        </p>
      </div>
    </div>
  );
}
