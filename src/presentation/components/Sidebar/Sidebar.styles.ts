import styled from 'styled-components'

export const SidebarContainer = styled.aside<{ $isOpen: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--bg-card, #fff); 
  border-right: 1px solid var(--border-color, #e2e8f0); /* Suavizado para combinar com #dbdee1 */
  padding: 2rem 1.25rem; /* Ajuste para dar mais respiro vertical e alinhar o conteúdo */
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
    background-color: var(--bg-card, #fff);
    border-bottom: 1px solid var(--border-color, #dbdee1);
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
  gap: 2.5rem; /* Mais espaço entre a logo e o início do menu */
`

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: 'Sora', var(--font-serif, serif); /* Forçando a fonte moderna do seu app */
  font-size: 1.35rem; /* Levemente menor para um ar mais sofisticado e corporativo */
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-foreground, #0f172a);
  padding-left: 0.75rem; /* Alinha perfeitamente com o texto interno dos NavItems */
  
  svg {
    color: var(--color-primary, #0f172a);
    width: 1.5rem;
    height: 1.5rem;
  }
`

export const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.375rem; /* Menu ligeiramente mais compacto e elegante */
`

export const NavItem = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.875rem;
  width: 100%;
  padding: 0.65rem 0.85rem; /* Padding profissional de painéis modernos */
  background: ${({ $active }) => ($active ? 'var(--bg-active, #f1f5f9)' : 'transparent')}; /* Substituído por um tom neutro sutil */
  color: ${({ $active }) => ($active ? 'var(--text-foreground, #0f172a)' : 'var(--text-muted, #475569)')}; /* Transição de peso visual */
  border: none;
  border-radius: 0.5rem;
  font-family: 'Sora', sans-serif;
  font-size: 0.9rem;
  font-weight: ${({ $active }) => ($active ? '600' : '500')}; /* Ativo ganha peso sem mudar cor */
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  text-align: left;

  &:hover {
    background: var(--bg-hover, #f8fafc);
    color: var(--text-foreground, #0f172a);
  }

  svg {
    width: 1.15rem;
    height: 1.15rem;
    opacity: ${({ $active }) => ($active ? '1' : '0.7')};
  }
`

export const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  border-top: 1px solid var(--border-color, #c3c3c3); /* Linha muito mais sutil e elegante */
  padding-top: 1.5rem;
  padding-left: 0.5rem;
  padding-right: 0.5rem;
`

export const UserProfile = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 0.5rem;
`

export const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0; /* Impede quebras de layout caso o nome seja muito longo */
  
  .name {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-foreground, #0f172a);
    white-space: nowrap;
    overflow: hidden;
    text-transform: capitalize;
    text-overflow: ellipsis;
  }
  
  .role {
    font-size: 0.75rem;
    font-weight: 400;
    color: var(--text-muted, #64748b); /* Cinza mais suave para criar hierarquia visual */
  }
`

export const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`

export const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-muted, #64748b);
  padding: 0.45rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.15s ease-in-out;

  &:hover {
    background: var(--bg-hover, #f1f5f9);
    color: var(--text-foreground, #0f172a);
  }

  svg {
    width: 1.1rem;
    height: 1.1rem;
  }
`