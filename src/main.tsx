import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'

// ✅ Correct local import
import { Provider as TanStackQueryProvider, getContext } from './integrations/tanstack-query/rootProvider'

import { routeTree } from './routeTree.gen'
import './styles.css'

const router = createRouter({
  routeTree,
   basepath: '/adeunisTest',
  context: {
    ...getContext(),
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('app')
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <TanStackQueryProvider>
        <RouterProvider router={router} />
      </TanStackQueryProvider>
    </StrictMode>
  )
}
