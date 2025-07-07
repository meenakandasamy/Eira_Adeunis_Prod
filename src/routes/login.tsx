import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { loginUser } from '@/integrations/service/auth';
import { PassEncrypt } from '@/utils/security/PassEncrypt';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const LoginMutation = useMutation({
    mutationFn: (data: any) => {
      return loginUser(data.email, data.password);
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const encrypted = PassEncrypt(password);
      const data = await LoginMutation.mutateAsync({ email, password: encrypted });

      console.log('Full login response:', JSON.stringify(data, null, 2));

      if (data?.accesstoken) {
        const userData = data;
        console.log(userData);
        
        localStorage.setItem('userToken', data.accesstoken);
         navigate({ to: '/user/home' });
           sessionStorage.setItem("emailId", userData.emailId);
      sessionStorage.setItem("customerName", userData.customerName);
      sessionStorage.setItem("userTypeId", String(userData.userTypeId));
      sessionStorage.setItem("userName", userData.userName);
      sessionStorage.setItem("companyName", userData.companyName);
      sessionStorage.setItem("roleId", String(userData.roleId));
      sessionStorage.setItem("customerId", String(userData.customerId));
      sessionStorage.setItem("userId", String(userData.userId));
      sessionStorage.setItem("subscriptionId", String(userData.subscriptionId));
      sessionStorage.setItem("userTypeName", userData.userTypeName);
      sessionStorage.setItem("subscriptionName", userData.subscriptionName);
      sessionStorage.setItem("firstLogin", String(userData.first_Login));
      sessionStorage.setItem("companyId", String(userData.companyId));
      sessionStorage.setItem("jwtToken", userData.accesstoken);
      } else {
        console.error('Invalid login response: no token found');
      }
    } catch (error: any) {
      console.error('Login error:', error.message || error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen">
      {/* Left Image Section */}
      <div className="hidden md:block md:w-1/2">
        <img
          src={`${import.meta.env.BASE_URL}adeunisBg.png`}
          alt="Visual"
          className="w-full h-full object-cover"
        />

      </div>

      {/* Right Form Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src={`${import.meta.env.BASE_URL}adeunisLogo.png`} alt="Logo" className="h-12" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-center mb-1">
            Login into account
          </h2>

          {/* Form */}
          <form className="space-y-4 mt-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            {/* Forgot Password & Sign Up Links */}
            <div className="flex justify-between text-sm mt-1">
              <button
                type="button"
                onClick={() => navigate({ to: '/signup' })}
                className="text-blue-600 hover:underline"
              >
                Don’t have an account? Sign up
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: '/forgotPassword' })}
                className="text-blue-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full mt-2 bg-teal-600 hover:bg-teal-700 text-white"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'LOGIN'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
