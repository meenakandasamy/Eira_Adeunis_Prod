import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import TanstackQueryLayout from '../integrations/tanstack-query/layout';
import { Toaster } from '@/components/form/Toast';
import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <>
      <Outlet />
      {/* Development tools */}
       <Toaster richColors closeButton />
      <TanStackRouterDevtools />
      <TanstackQueryLayout />
    </>
  ),
})

