// src/routes/login.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useState } from 'react'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // 🟢 Simulate successful login
    navigate({ to: '/user/home' })
  }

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
            >
              LOGIN
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
