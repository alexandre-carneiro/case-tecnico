import React from 'react'
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    useMediaQuery,
    useTheme,
} from '@mui/material'
import { AccountCircle, Menu as MenuIcon } from '@mui/icons-material'
import { useAuth } from '../../../contexts/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import styled from 'styled-components'

const StyledAppBar = styled(AppBar)`
    && {
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    }
`

const NavButton = styled(Button)<{ active?: boolean }>`
    && {
        color: white;
        margin-right: 16px;
        text-transform: none;
        font-weight: 500;
        ${props => props.active && `
            background-color: rgba(255, 255, 255, 0.2);
            font-weight: 600;
        `}
        &:hover {
            background-color: rgba(255, 255, 255, ${props => props.active ? '0.25' : '0.1'});
        }
    }
`

export const Navbar: React.FC = () => {
    const { user, logout, isAdmin } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

    const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
        handleClose()
    }

    const handleMobileMenuToggle = () => {
        setMobileMenuOpen(!mobileMenuOpen)
    }

    const handleNavigation = (path: string) => {
        navigate(path)
        setMobileMenuOpen(false)
    }

    return (
        <>
            <StyledAppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        Controle de Espaços
                    </Typography>
                    {isMobile ? (
                        <>
                            <IconButton
                                size="large"
                                edge="end"
                                aria-label="menu"
                                onClick={handleMobileMenuToggle}
                                color="inherit"
                            >
                                <MenuIcon />
                            </IconButton>
                            <IconButton
                                size="large"
                                edge="end"
                                aria-label="account"
                                aria-controls="menu-appbar"
                                aria-haspopup="true"
                                onClick={handleMenu}
                                color="inherit"
                            >
                                <AccountCircle />
                            </IconButton>
                        </>
                    ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <NavButton 
                                onClick={() => navigate('/')} 
                                active={location.pathname === '/'}
                            >
                                Dashboard
                            </NavButton>
                            {isAdmin && (
                                <>
                                <NavButton 
                                    onClick={() => navigate('/students')}
                                    active={location.pathname === '/students'}
                                >
                                    Estudantes
                                </NavButton>
                                <NavButton 
                                    onClick={() => navigate('/environments')}
                                    active={location.pathname === '/environments'}
                                >
                                    Ambientes
                                </NavButton>
                                </>
                            )}
                            <NavButton 
                                onClick={() => navigate('/presences')}
                                active={location.pathname === '/presences'}
                            >
                                Presenças
                            </NavButton>
                            <IconButton
                                size="large"
                                edge="end"
                                aria-label="account"
                                aria-controls="menu-appbar"
                                aria-haspopup="true"
                                onClick={handleMenu}
                                color="inherit"
                            >
                                <AccountCircle />
                            </IconButton>
                        </Box>
                    )}
                    <Menu
                        id="menu-appbar"
                        anchorEl={anchorEl}
                        anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                        }}
                        keepMounted
                        transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                        }}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                    >
                        <MenuItem disabled>Usuário {user?.role === 'admin' ? 'Administrador' : 'Estudante'}</MenuItem>
                        <MenuItem disabled>{user?.name}</MenuItem>
                        <MenuItem disabled>{user?.email}</MenuItem>
                        <MenuItem onClick={handleLogout}>Sair</MenuItem>
                    </Menu>
                </Toolbar>
            </StyledAppBar>
            <Drawer
                anchor="right"
                open={mobileMenuOpen}
                onClose={handleMobileMenuToggle}
            >
                <Box sx={{ width: 250, pt: 2 }}>
                    <List>
                        <ListItem disablePadding>
                            <ListItemButton 
                                onClick={() => handleNavigation('/')}
                                selected={location.pathname === '/'}
                                sx={{
                                    '&.Mui-selected': {
                                        backgroundColor: 'primary.main',
                                        color: 'white',
                                        '&:hover': {
                                            backgroundColor: 'primary.dark',
                                        },
                                    },
                                }}
                            >
                                <ListItemText primary="Dashboard" />
                            </ListItemButton>
                        </ListItem>
                        {isAdmin && (
                            <>
                                <ListItem disablePadding>
                                    <ListItemButton 
                                        onClick={() => handleNavigation('/students')}
                                        selected={location.pathname === '/students'}
                                        sx={{
                                            '&.Mui-selected': {
                                                backgroundColor: 'primary.main',
                                                color: 'white',
                                                '&:hover': {
                                                    backgroundColor: 'primary.dark',
                                                },
                                            },
                                        }}
                                    >
                                        <ListItemText primary="Estudantes" />
                                    </ListItemButton>
                                </ListItem>
                                <ListItem disablePadding>
                                    <ListItemButton 
                                        onClick={() => handleNavigation('/environments')}
                                        selected={location.pathname === '/environments'}
                                        sx={{
                                            '&.Mui-selected': {
                                                backgroundColor: 'primary.main',
                                                color: 'white',
                                                '&:hover': {
                                                    backgroundColor: 'primary.dark',
                                                },
                                            },
                                        }}
                                    >
                                        <ListItemText primary="Ambientes" />
                                    </ListItemButton>
                                </ListItem>
                            </>
                        )}
                        <ListItem disablePadding>
                            <ListItemButton 
                                onClick={() => handleNavigation('/presences')}
                                selected={location.pathname === '/presences'}
                                sx={{
                                    '&.Mui-selected': {
                                        backgroundColor: 'primary.main',
                                        color: 'white',
                                        '&:hover': {
                                            backgroundColor: 'primary.dark',
                                        },
                                    },
                                }}
                            >
                                <ListItemText primary="Presenças" />
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>
            </Drawer>
        </>
    )
}

