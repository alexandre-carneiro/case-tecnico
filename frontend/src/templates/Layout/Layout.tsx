import { Container, Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { Navbar } from '../../components/organisms/Navbar'
import styled from 'styled-components'

const MainContent = styled(Box)`
    padding: 16px 0;
    min-height: calc(100vh - 64px);
    
    @media (min-width: 600px) {
        padding: 24px 0;
    }
`

export const Layout: React.FC = () => {
    return (
        <>
        <Navbar />
        <MainContent>
            <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            <Outlet />
            </Container>
        </MainContent>
        </>
    )
}

