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
  const [showPassword, setShowPassword] = useState(false);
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
    sessionStorage.setItem(
  'userMapDetails',
  JSON.stringify(userData.userMapDetails)
)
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
        } catch (error) {
          console.error('Error fetching company logo:', error);
        }
        navigate({ to: '/user/home' });
        resetTimer();
      }
    } catch (error: any) {
      console.log(error);

      if(error.status==="404"){
        toast.error('User not found');
      }
        if(error.status===406){
        toast.error('Invalid email or password');
      }else if(error.response.data==="User is inactive. Please contact admin."){
 toast.error('User is inactive. Please contact admin.');
      }else if(error.response.data==="Too many attempts, try again later."){
 toast.error('Too many attempts, try again later.');
      }
      else if(error.response.data==="Invalid email or password"){
 toast.error('Invalid email or password');
      }else{
         toast.error('Something went wrong');
      }
  const data=error.response
      // toast.error(data);
    } finally {
      setLoading(false);
    }
  };


  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: (data:any)=>{
          localStorage.setItem('selectedSiteId', data[0]?.siteId?.toString());
      localStorage.setItem('selectedSiteName', data[0]?.siteName?.toString());
        setSitedata(data);
      },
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
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="pr-10 password-input-no-icon" /* Added class to hide default eye icon */
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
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
              className="w-full mt-2 bg-teal-600 hover:bg-teal-700
 text-white justify-center"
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
