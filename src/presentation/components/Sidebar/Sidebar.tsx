import { 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  PieChart, 
  Settings, 
  SunMoon, 
  TrendingUp,
  Wallet, 
  X } from 'lucide-react'
import { useState } from 'react'

import { ActionButtons, FooterSection, IconButton, LogoContainer, MobileHeader, NavItem, NavList, SidebarContainer, TopSection, UserInfo, UserProfile } from '@/presentation/components/Sidebar/Sidebar.styles'

interface SidebarProps {
  currentRoute?: string;
  onNavigate?: (route: string) => void;
  onLogout?: () => void;
  onToggleTheme?: () => void;
  userName: string;
}

export function Sidebar({ 
  currentRoute = 'dashboard', 
  onNavigate, 
  onLogout, 
  onToggleTheme,
  userName, 
}: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
    { id: 'expenses', label: 'Despesas', icon: <Wallet /> },
    { id: 'analytics', label: 'Gráficos', icon: <PieChart /> },
    { id: 'settings', label: 'Configurações', icon: <Settings /> },
  ]

  const handleNavigation = (id: string) => {
    if (onNavigate) onNavigate(id)
    setIsMobileOpen(false) // Fecha o menu no mobile após clicar
  }

  return (
    <>
      <MobileHeader>
        <LogoContainer>
          <TrendingUp />
          <span>Centav</span>
        </LogoContainer>
        <IconButton onClick={() => setIsMobileOpen(!isMobileOpen)} aria-label="Toggle menu">
          {isMobileOpen ? <X /> : <Menu />}
        </IconButton>
      </MobileHeader>

      <SidebarContainer $isOpen={isMobileOpen}>
        <TopSection>
          {/* Logo - Escondido no mobile pois o MobileHeader já o possui */}
          <LogoContainer className="hidden md:flex">
            <TrendingUp />
            <span>Centav</span>
          </LogoContainer>

          {/* Lista de Navegação */}
          <NavList>
            {navigationItems.map((item) => (
              <NavItem
                key={item.id}
                $active={currentRoute === item.id}
                onClick={() => handleNavigation(item.id)}
              >
                {item.icon}
                {item.label}
              </NavItem>
            ))}
          </NavList>
        </TopSection>

        {/* Rodapé: Perfil, Logout e Tema */}
        <FooterSection>
          <UserProfile>
            <UserInfo>
              <span className="name">{userName}</span>
              <span className="role">GMS Tech</span>
            </UserInfo>
            
            <ActionButtons>
              <IconButton onClick={onToggleTheme} title="Alternar Tema">
                <SunMoon />
              </IconButton>
              
              <IconButton onClick={onLogout} title="Sair da Conta">
                <LogOut />
              </IconButton>
            </ActionButtons>
          </UserProfile>
        </FooterSection>
      </SidebarContainer>
    </>
  )
}