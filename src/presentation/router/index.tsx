import { createBrowserRouter } from 'react-router-dom'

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
    ],
  },
])
