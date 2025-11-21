import { Link as MuiLink, LinkProps as MuiLinkProps } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export interface LinkProps extends Omit<MuiLinkProps, 'component' | 'href'> {
    to?: string
    href?: string
    children: React.ReactNode
}

export const Link: React.FC<LinkProps> = ({ to, href, children, sx, ...props }) => {
    const linkStyles = {
        textDecoration: 'none',
        '&:hover': {
            textDecoration: 'underline',
        },
        ...sx,
    }

    if (to) {
        return (
            <MuiLink component={RouterLink} to={to} sx={linkStyles} {...props}>
                {children}
            </MuiLink>
        )
    }

    return (
        <MuiLink href={href} sx={linkStyles} {...props}>
            {children}
        </MuiLink>
    )
}
