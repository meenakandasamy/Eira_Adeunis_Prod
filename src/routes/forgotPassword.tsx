// src/routes/forgot-password.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { forgotPassword } from '@/integrations/Services/auth'; // ✅ Import the function
import { toast } from 'sonner'
export const Route = createFileRoute('/forgotPassword')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const data = await forgotPassword(email); 
       toast.success('Your password has been reset successfully')
       console.log();
       
       navigate({ to: '/login' });
      setMessage(data.message || 'Reset link sent to your email.');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow max-w-md w-full">
        <div className="flex justify-center mb-6">
          <img src={`${import.meta.env.BASE_URL}green_logo.jpeg`} alt="Logo" className="h-12" />
        </div>
        <h2 className="text-2xl font-bold text-center mb-2">
          Forgot Password <span role="img" aria-label="lock">🔒</span>
        </h2>
        <p className="text-center text-gray-600 mb-4 text-sm">
          Enter your email and we'll send you instructions to reset your password
        </p>

        <form onSubmit={handleSubmit}>
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mb-4"
          />
          <Button
            type="submit"
            className="w-full bg-blue-900 hover:bg-blue-800 text-white"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Reset Password'}
          </Button>
        </form>

        {/* Success or Error Message */}
        {message && (
          <p className="text-green-600 text-sm mt-4 text-center">{message}</p>
        )}
        {error && (
          <p className="text-red-600 text-sm mt-4 text-center">{error}</p>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={() => navigate({ to: '/login' })}
            className="text-blue-700 text-sm underline"
          >
            &lt; Back to login
          </button>
        </div>
      </div>
    </div>
  );
}
