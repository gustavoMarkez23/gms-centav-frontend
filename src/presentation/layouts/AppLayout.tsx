import React, { useState } from 'react'
import styled from 'styled-components'

import { useAuth } from '@/application/context'
import { Sidebar } from '@/presentation/components/Sidebar/Sidebar'

const LayoutWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: #f7f8fa;
`

const PageContent = styled.main`
  flex: 1;
  min-height: 100vh;
  color: #0f172a;
  padding: 32px 24px;
  font-family: 'Sora', sans-serif;
  

  margin-left: 260px; 

  @media (max-width: 768px) {
    margin-left: 0;
    padding: 24px 16px;
    padding-top: 84px; 
  }
`

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [currentRoute, setCurrentRoute] = useState('expenses')
  const { logout } = useAuth()

  return (
    <LayoutWrapper>
      <Sidebar
        currentRoute={currentRoute}
        onNavigate={(route) => setCurrentRoute(route)}
        onLogout={() => { void logout() }}
        onToggleTheme={() => console.log('Toggle Theme')}
        userName="Gustavo Marques"
      />
      <PageContent>
        {children}
      </PageContent>
    </LayoutWrapper>
  )
}