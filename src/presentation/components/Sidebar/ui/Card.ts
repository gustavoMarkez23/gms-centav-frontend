import styled from 'styled-components'

export const Card = styled.article<{ $accent?: string }>`
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 16px;
  border-left: 4px solid ${(props) => props.$accent ?? '#00b8d4'};
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.04);

  h3 {
    margin: 0;
    font-size: 0.78rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: #64748b;
  }

  strong {
    display: block;
    margin-top: 10px;
    font-size: 2rem;
    line-height: 1;
    color: #0f172a;
  }

  p {
    margin: 10px 0 0;
    color: #64748b;
    font-size: 0.85rem;
  }
`