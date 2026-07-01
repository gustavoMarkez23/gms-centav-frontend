import { createBrowserRouter } from 'react-router-dom'

import AuthPage from '@/presentation/pages/auth/AuthPage'
import ExpensesPage from '@/presentation/pages/expenses/ExpensesPage'
import { RootLayout } from '@/presentation/router/root-layout'

export const routes = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <ExpensesPage />,
      },
      {
        path: '/auth',
        element: <AuthPage />,
      },
    ],
  },
])
