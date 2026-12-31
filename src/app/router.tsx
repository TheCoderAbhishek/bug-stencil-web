import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { GuestOnly, RequireAccount, SessionLayout } from './guards';
import { CrashPage, NotFoundPage } from './pages/ErrorPages';
import { RootLayout } from './RootLayout';

/** Every page loads its own code, so a client's phone never downloads the inbox. */
export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: CrashPage,
    HydrateFallback: () => null,
    children: [
      { path: '/', element: <Navigate to="/app" replace /> },
      {
        path: '/r/:token',
        lazy: { Component: async () => (await import('./pages/IntakeRoute')).IntakeRoute },
      },
      {
        Component: SessionLayout,
        children: [
          {
            Component: GuestOnly,
            children: [
              {
                path: '/login',
                lazy: { Component: async () => (await import('@/features/auth/SignInPage')).SignInPage },
              },
              {
                path: '/register',
                lazy: { Component: async () => (await import('@/features/auth/RegisterPage')).RegisterPage },
              },
            ],
          },
          {
            Component: RequireAccount,
            children: [
              {
                path: '/app',
                lazy: { Component: async () => (await import('./pages/WorkspacePage')).WorkspacePage },
              },
              {
                path: '/app/reports/:id',
                lazy: { Component: async () => (await import('./pages/ReportRoute')).ReportRoute },
              },
            ],
          },
        ],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
