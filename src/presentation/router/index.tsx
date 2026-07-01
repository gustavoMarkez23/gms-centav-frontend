import { createBrowserRouter } from 'react-router-dom'

import { ProtectedRoute } from '@/presentation/components/common/ProtectedRoute'
import AuthPage from '@/presentation/pages/auth/AuthPage'
import ExpensesPage from '@/presentation/pages/expenses/ExpensesPage'
import { RootLayout } from '@/presentation/router/root-layout'

export const routes = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: (
          <ProtectedRoute>
            <ExpensesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/auth',
        element: <AuthPage />,
      },
    ],
  },
])
