import styled from 'styled-components'

export const SidebarContainer = styled.aside<{ $isOpen: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--bg-card, #0f172a); 
  border-right: 1px solid var(--border-color, #1e293b);
  padding: 1.5rem;
  width: 260px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  transition: transform 0.3s ease-in-out;
  z-index: 50;
  box-sizing: border-box;

  @media (max-width: 768px) {
    width: 100%;
    transform: ${({ $isOpen }) => ($isOpen ? 'translateX(0)' : 'translateX(-100%)')};
    height: calc(100vh - 60px);
    top: 60px;
  }
`

export const MobileHeader = styled.header`
  display: none;
  box-sizing: border-box;
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: var(--bg-card, #0f172a);
    border-bottom: 1px solid var(--border-color, #1e293b);
    padding: 0 1.5rem;
    width: 100%;
    height: 60px;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 60;
  }
`

export const TopSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: var(--font-serif, serif);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-foreground, #f8fafc);
  
  svg {
    color: var(--color-primary, #0ea5e9);
  }
`

export const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`

export const NavItem = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: ${({ $active }) => ($active ? 'var(--bg-active, #1e293b)' : 'transparent')};
  color: ${({ $active }) => ($active ? 'var(--text-foreground, #f8fafc)' : 'var(--text-muted, #94a3b8)')};
  border: none;
  border-radius: 0.5rem;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;

  &:hover {
    background: var(--bg-hover, #1e293b);
    color: var(--text-foreground, #f8fafc);
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`

export const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  border-top: 1px solid var(--border-color, #1e293b);
  padding-top: 1.25rem;
`

export const UserProfile = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`

export const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  
  .name {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-foreground, #f8fafc);
  }
  
  .role {
    font-size: 0.75rem;
    color: var(--text-muted, #94a3b8);
  }
`

export const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`

export const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-muted, #94a3b8);
  padding: 0.5rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--bg-hover, #1e293b);
    color: var(--text-foreground, #f8fafc);
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`