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
    subscriptionId: '',
    agreed: false,
  });

  const [userTypes, setUserTypes] = useState<{ id: number; userType: string }[]>([]);
  const [subscriptions, setSubscriptions] = useState<{ id: number; subscriptionType: string }[]>([]);
  const [showTerms, setShowTerms] = useState(false); // Modal visibility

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
        domain: 'https://inspirece.com/adeuniseira/',
        userTypeId: 1,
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
          <Input
            placeholder="Customer Name"
            value={form.customerName}
            onChange={(e) => handleChange('customerName', e.target.value)}
            required
          />

          {/* Terms & Conditions */}
          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id="terms"
              checked={form.agreed}
              onChange={(val) => handleChange('agreed', val)}
            />
            <label
              htmlFor="terms"
              className="text-sm text-gray-700 hover:underline cursor-pointer"
              onClick={() => setShowTerms(true)}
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

        {/* Terms Modal */}
        {showTerms && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white p-6 rounded max-w-2xl w-full shadow-lg max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Terms and Conditions</h3>
                <button
                  className="text-gray-500 hover:text-gray-700"
                  onClick={() => setShowTerms(false)}
                >
                  ✕
                </button>
              </div>

              <div className="text-sm space-y-2">
                <p><strong>How does SaaS work?</strong></p>
                <p>Software is computer programs or apps that help us do different tasks on our computers or devices. It can be anything from simple text editor to complex video editing or accounting software.</p>
                <p>Software as a Service (SaaS) is a way of using software where the user doesn't have to download or install it on their devices. Instead, we can directly access and use it over the internet using an internet browser like Google Chrome, Microsoft Edge, etc.</p>
                <p>When a company offers a platform or software through SaaS, they give the business or people the right to use their software online without transferring any ownership rights. These permissions or arrangements are called licenses that outline the rules for using the software. The rules for this kind of licensing specify things like how many people can use the software, how long they can use it, and any limitations or restrictions. This is the way the software company protects their software and any unauthorized use or misuse.</p>
                <p>The SaaS Agreement and Website Terms and Conditions are different documents. SaaS is about the rules and regulations pertaining to the use of software online without downloading it. It is only applicable when someone subscribes to the SaaS. On the other hand, Website Terms and Conditions are rules and regulations concerning the use of a website. Whenever a user visits a website, the Website Terms and Conditions will be applicable to such users.</p>
                <p><strong>How to use this document?</strong></p>
                <p>You can use this Agreement by filling in the relevant details of your SaaS service. The Agreement helps in defining the rights, obligations, and limitations of both the service provider and the user/subscriber. It is essential to carefully review and understand the Agreement, making any necessary modifications to ensure it aligns with your specific business requirements.</p>
                <p><strong>Major clauses covered under this Agreement:</strong></p>
                <ul className="list-disc pl-5">
                  <li>Service delivery: defines the scope and specifics of the SaaS service provided.</li>
                  <li>Payment terms: defines the payment structure, payment methods, frequency and so on.</li>
                  <li>Intellectual property: specifies the ownership and usage of intellectual property rights associated with the SaaS and end-user data.</li>
                  <li>Data protection and privacy: details the measures taken to protect the subscriber/end-user data.</li>
                  <li>Limitation of liability: defines the extent of liability for the service provider in case of any direct or indirect damage to the subscriber or end-user.</li>
                  <li>Termination or suspension: outlines the conditions and procedures for terminating or suspending the SaaS services. This also outlines the refund eligibility of Subscribers.</li>
                  <li>Dispute resolution: outlines the process for resolving disputes such as arbitration and litigation.</li>
                  <li>To make the Agreement valid, you can take online consent using a checkbox or "I Agree" button capturing date, time, and customer details.</li>
                </ul>
                <p><strong>Applicable Laws:</strong> Information Technology Act, 2000, Indian Contract Act, 1872, Consumer Protection Act, 2019.</p>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button
                  onClick={() => setShowTerms(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-black"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    handleChange('agreed', true);
                    setShowTerms(false);
                  }}
                  className="bg-blue-700 hover:bg-blue-600 text-white"
                >
                  Accept
                </Button>
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-sm mt-4 text-gray-500">
          Copyright ©{' '}
          <a
            className="text-blue-700 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Webdyn
          </a>{' '}
          2025.
        </p>
      </div>
    </div>
  );
}
