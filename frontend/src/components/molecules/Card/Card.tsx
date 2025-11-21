import { Card as MuiCard, CardContent, CardProps } from '@mui/material'
import styled from 'styled-components'

const StyledCard = styled(MuiCard)`
    && {
        background-color: white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        border-radius: 8px;
    }
`

export interface CustomCardProps extends CardProps {
    children: React.ReactNode
    title?: string
}

export const Card: React.FC<CustomCardProps> = ({ children, title, ...props }) => {
  return (
        <StyledCard {...props}>
            <CardContent>
                {title && <h3>{title}</h3>}
                {children}
            </CardContent>
        </StyledCard>
  )
}

