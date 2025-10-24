import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { loginUser } from '@/integrations/Services/auth';
import { PassEncrypt } from '@/utils/security/PassEncrypt';
import { useQueriesFnWithId } from '@/utils/common/queryUtils';
import { commonQuery, commonServices } from '@/integrations/Services/commonService';
import { FetchCompanybyId } from '@/integrations/Services/customerService';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [Sitedata, setSitedata] = useState<Array<any>>([]);

  const timerRef = useRef<number | null>(null);

  function logoutUser() {
    sessionStorage.clear();
    localStorage.clear();
    navigate({ to: '/login' });
  }

  // reset inactivity timer
  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      logoutUser();
    }, 60 * 60 * 1000); // 1 hour
  };

  // attach activity listeners
  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer(); // start timer when component mounts

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  const LoginMutation = useMutation({
    mutationFn: (data: any) => loginUser(data.email, data.password),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const encrypted = PassEncrypt(password);
      const data = await LoginMutation.mutateAsync({
        email,
        password: encrypted,
      });

      console.log(data?.isNewUser);

      if (data?.isNewUser === true && data?.first_Login === false) {
        navigate({ to: '/changePassword' });
        sessionStorage.setItem('userId', String(data.userId));
      } else if (data?.accesstoken) {
        console.log('Login successful:', data);
        const userData = data;
        localStorage.setItem('userToken', data.accesstoken);
        sessionStorage.setItem('session', JSON.stringify(userData));
        sessionStorage.setItem('jwtToken', data.accesstoken);
        sessionStorage.setItem('emailId', userData.emailId);
        sessionStorage.setItem('customerName', userData.customerName);
        sessionStorage.setItem('userTypeId', String(userData.userTypeId));
        sessionStorage.setItem('userName', userData.userName);
        sessionStorage.setItem('companyName', userData.companyName);
        sessionStorage.setItem('roleId', String(userData.roleId));
        sessionStorage.setItem('customerId', String(userData.customerId));
        sessionStorage.setItem('userId', String(userData.userId));
        sessionStorage.setItem('subscriptionId', String(userData.subscriptionId));
        sessionStorage.setItem('userTypeName', userData.userTypeName);
        sessionStorage.setItem('subscriptionName', userData.subscriptionName);
        sessionStorage.setItem('firstLogin', String(userData.first_Login));
        sessionStorage.setItem('companyId', String(userData.companyId));
        sessionStorage.setItem('customerLogoPath', String(userData.customerLogopath));

        // Fetch company logo by customerId (not companyId)
       try {
          const companyData = await FetchCompanybyId(userData.customerId);
          console.log('Fetched customer data:', companyData);
          if (companyData && companyData.length > 0 && companyData[0].customerLogoPath) {
            console.log('Setting customer logo path:', companyData[0].customerLogoPath);
            sessionStorage.setItem('customerLogoPath', companyData[0].customerLogoPath);
          } else {
            console.log('No customer logo found for customer ID:', userData.customerId);
          }
        } catch (error) {
          console.error('Error fetching company logo:', error);
        }

        navigate({ to: '/user/home' });

        // reset inactivity timer immediately after login
        resetTimer();
      }
    } catch (error: any) {
      toast.error(error.message);
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (Sitedata !== null) {
      console.log(Sitedata);

      localStorage.setItem('selectedSiteId', Sitedata[0]?.siteId?.toString());
      localStorage.setItem('selectedSiteName', Sitedata[0]?.siteName?.toString());
    }
  }, [Sitedata]);

  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: setSitedata,
      id: sessionStorage.getItem('userId'),
    },
  ];

  useQueriesFnWithId(StateCallQuery);

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Left Image Section */}
      <div className="w-full md:w-1/2 h-1/2 md:h-screen">
        <img
          src={`${import.meta.env.BASE_URL}image.jpg`}
          alt="Visual"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right Form Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white p-6 sm:p-10 h-1/2 md:h-screen overflow-auto">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img
              src={`${import.meta.env.BASE_URL}Webdyn.png`}
              alt="Logo"
              className="h-12"
            />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-center mb-4">
            Login into account
          </h2>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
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

            {/* Links */}
            <div className="flex flex-col sm:flex-row justify-between text-sm mt-2 gap-2 sm:gap-0">
              <button
                id="signUpBtn"
                type="button"
                onClick={() => navigate({ to: '/signup' })}
                className="text-blue-600 hover:underline text-left"
              >
                Don’t have an account? Sign up
              </button>
              <button
                id="forgotPasswordBtn"
                type="button"
                onClick={() => navigate({ to: '/forgotPassword' })}
                className="text-blue-600 hover:underline text-left"
              >
                Forgot Password?
              </button>
            </div>

            <Button
              id="loginBtn"
              type="submit"
              className="w-full mt-2 bg-teal-600 hover:bg-teal-700 text-white justify-center"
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
