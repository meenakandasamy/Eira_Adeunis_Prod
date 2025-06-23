import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/user/home')({
  component: HomePage,
})

function HomePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Welcome to Home Page</h1>

      
    </div>
  )
}
