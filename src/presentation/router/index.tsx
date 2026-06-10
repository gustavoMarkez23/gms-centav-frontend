import { createBrowserRouter } from 'react-router-dom'

import { RootLayout } from '@/presentation/router/root-layout'

export const routes = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <div>Home</div>,
      },
    ],
  },
])
