// src/routes/login.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
// import { toast } from 'react-toastify'; // For notifications (if you want to use toast notifications)
import { loginUser } from '@/integrations/auth'; // Import the login function
export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // To handle loading state

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log('Submit triggered ✅');
  console.log({ email, password }); // log the actual values


    try {
console.log('Calling loginUser...');
const data = await loginUser(email, password); // <== if this crashes, logs after won't show
console.log('Login success:', data);

      if (data) {
        // Simulate successful login, store data (token) if required
        localStorage.setItem('userToken', data.token); // Store token or other data if needed
        navigate({ to: '/user/home' }); // Navigate to home page after login
      }
    } catch (error: any) {
      // toast.error(error.message); // Display error message
    } finally {
      setLoading(false);
    }
  };
console.log('LoginPage rendered');

  return (
    <div className="flex min-h-screen">
      {/* Left Side Image */}
      <div className="hidden md:block md:w-1/2">
        <img src="/adeunisBg.png" alt="Visual" className="w-full h-full" />
      </div>

      {/* Right Side Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-6">
            <img src="/adeunisLogo.png" alt="Logo" className="h-12" />
          </div>

          <h2 className="text-2xl font-bold text-center mb-1">
            Login into account
          </h2>

          <form className="space-y-4 mt-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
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
              />
            </div>

            <Button
              type="submit"
              className="w-full mt-2 bg-teal-600 hover:bg-teal-700 text-white"
              disabled={loading} // Disable button when loading
            >
              {loading ? 'Logging in...' : 'LOGIN'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
