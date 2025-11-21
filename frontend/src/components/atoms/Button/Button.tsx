import { Button as MuiButton, ButtonProps as MuiButtonProps } from '@mui/material'
import styled from 'styled-components'

const StyledButton = styled(MuiButton)`
    && {
        text-transform: none;
        font-weight: 600;
        padding: 10px 24px;
    }
`

export interface ButtonProps extends MuiButtonProps {
    children: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({ children, ...props }) => {
    return <StyledButton {...props}>{children}</StyledButton>
}

