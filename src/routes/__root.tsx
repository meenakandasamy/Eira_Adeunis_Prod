import { Outlet, createRootRouteWithContext, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useIdleTimer } from 'react-idle-timer'
import TanstackQueryLayout from '../integrations/tanstack-query/layout';
import type { QueryClient } from '@tanstack/react-query'
import { Toaster } from '@/components/form/Toast';
// import { AnimatePresence, motion } from 'framer-motion';
// import internalSession from '../../session.json';

import type { NavItem } from '@/types/session';

// import Layout from '@/components/layout/NavLayout';
import { useRestoreSession } from '@/hooks/useSessionRestore';
import { SetSessionCookie } from '@/utils/common/cookieHandler';
import { altSession } from '@/utils/common/sessionAltWay';
import { InactivityProvider } from '@/contexts/InactivityContext';

interface MyRouterContext {
  queryClient: QueryClient
  session: Session;
}

// export const Route = createRootRouteWithContext<MyRouterContext>()({
//   component: () => (
//     <>
//       <Outlet />
//       {/* Development tools */}
//       <Toaster richColors closeButton />
//       <TanStackRouterDevtools />
//       <TanstackQueryLayout />
//     </>
//   ),
// })
export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad() {
    const devFn = altSession();
    const session = sessionStorage.getItem('session')
      ? JSON.parse(sessionStorage.getItem('session')!)
      : devFn
    // // ? internalSession
    // : null;
    if (!session) return;
    sessionStorage.setItem('session', JSON.stringify(session));
    SetSessionCookie(session);
    return{session}
  },
  component: () => {

    const routerState = useRouterState();
    const currentPath = routerState.location.pathname;
    useRestoreSession();

    return (
      <InactivityProvider>
        <div className="flex h-[100dvh] w-full">
          {/* <Layout path={currentPath}> */}
          <div className="flex flex-1 overflow-auto">
            {/* <AnimatePresence mode="wait">
                <motion.div
                  key={currentPath}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="h-full w-full flex flex-1"
                > */}
            <div className="w-full">
              <Outlet />
            </div>
            {/* </motion.div>
              </AnimatePresence> */}
            <Toaster richColors closeButton />
            <TanStackRouterDevtools />
            <TanstackQueryLayout />
          </div>
          {/* </Layout> */}
        </div>
      </InactivityProvider>
    );
  },
});
