// src/routes/login.tsx
import { createFileRoute } from "@tanstack/react-router"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Link } from "@tanstack/react-router"

export const Route = createFileRoute("/login")({
  component: LoginPage,
})

function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* Left Side: Background Image */}
      <div className="hidden md:block md:w-1/2">
        <img
          src="/adeunisBg.png"
          alt="Visual"
          className=" w-full h-full"
        />
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src="/adeunisLogo.png" alt="Adeunis Logo" className="h-12" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-center mb-1">Login into account</h2>

          {/* Form */}
          <form className="space-y-4 mt-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className=" mt-1"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="mt-1"
              />
            </div>

            <div className="flex justify-between items-center text-sm mt-2">
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="remember" className="accent-blue-600" />
                <label htmlFor="remember">Remember me</label>
              </div>
              {/* <Link to="/forgot-password" className="text-blue-600 hover:underline">
                Forgot Password?
              </Link> */}
            </div>

            <Button
              type="submit"
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              LOGIN
            </Button>

            {/* Divider */}
            <div className="flex items-center my-4">
              <div className="flex-grow h-px bg-gray-300" />
              <span className="mx-2 text-sm text-gray-500">or login with</span>
              <div className="flex-grow h-px bg-gray-300" />
            </div>

            {/* Social Login */}
            <div className="flex justify-between">
              <Button variant="outline" className="w-[30%]">
                <img src="https://cdn-icons-png.flaticon.com/512/733/733547.png" alt="Facebook" className="w-5 h-5" />
              </Button>
              <Button variant="outline" className="w-[30%]">
                <img src="https://cdn-icons-png.flaticon.com/512/281/281764.png" alt="Google" className="w-5 h-5" />
              </Button>
              <Button variant="outline" className="w-[30%]">
                <img src="https://cdn-icons-png.flaticon.com/512/733/733579.png" alt="Twitter" className="w-5 h-5" />
              </Button>
            </div>

            <p className="text-center text-sm mt-4">
              Don’t have an account?{" "}
              {/* <Link to="/register" className="text-blue-600 hover:underline">
                Register here
              </Link> */}
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
