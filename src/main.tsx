import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createHashHistory, createRouter } from '@tanstack/react-router';
import * as TanstackQuery from './integrations/tanstack-query/root-provider';
import { SetSessionCookie, GetSessionCookie } from '@/utils/common/cookieHandler';
import { altSession } from '@/utils/common/sessionAltWay';

// Import the generated route tree
import { routeTree } from './routeTree.gen';

import reportWebVitals from './reportWebVitals.ts';

// import { Session } from './types/session.ts';
import './styles.css';

// Ensure session is initialized before creating the router
function initializeSession(): Session | null {
  try {
    const raw = sessionStorage.getItem('session');
    if (raw) {
      const s = JSON.parse(raw);
      if (s) return s as Session;
    }

    const cookieSession = GetSessionCookie();
    if (cookieSession) {
      sessionStorage.setItem('session', JSON.stringify(cookieSession));
      SetSessionCookie(cookieSession);
      return cookieSession;
    }

    const devSession = altSession() as unknown as Session | undefined | null;
    if (devSession) {
      sessionStorage.setItem('session', JSON.stringify(devSession));
      SetSessionCookie(devSession);
      return devSession;
    }
  } catch {
    // no-op: fall through to null
  }
  return null;
}

const initialSession = initializeSession();

// Create a new router instance
const router = createRouter({
  routeTree,
  history: createHashHistory(),
  context: {
    ...TanstackQuery.getContext(),
    session: initialSession,

  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

// Render the app
const rootElement = document.getElementById('app');
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <TanstackQuery.Provider>
        <RouterProvider router={router} />
      </TanstackQuery.Provider>
    </StrictMode>
  );
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals(console.log);
