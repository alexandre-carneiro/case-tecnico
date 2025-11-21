import { useEffect, useState } from 'react'
import { Grid, Typography, Box, CircularProgress } from '@mui/material'
import { Card } from '../../components/molecules/Card'
import api from '../../services/api'
import { EnvironmentType } from '../../services/environmentService'
import styled from 'styled-components'

const StyledBox = styled(Box)`
    margin-bottom: 24px;
`

const typeLabels: Record<EnvironmentType, string> = {
    sala_aula: 'Sala de Aula',
    laboratorio: 'Laboratório',
    sala_estudos: 'Sala de Estudos',
}

interface Statistics {
    environment: {
        id: string
        name: string
        type: EnvironmentType
        capacity: number
    }
    currentOccupancy: number
    availableSpots: number
    occupancyRate: number
}

export const Dashboard: React.FC = () => {
    const [statistics, setStatistics] = useState<Statistics[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStatistics = async () => {
        try {
            const response = await api.get('/presences/estatisticas')
            setStatistics(response.data.data)
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error)
        } finally {
            setLoading(false)
        }
        }

        fetchStatistics()
    }, [])

    if (loading) {
        return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress />
        </Box>
        )
    }

    return (
        <>
            <StyledBox>
                <Typography variant="h4" component="h1" gutterBottom>
                    Dashboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Estatísticas de ocupação dos ambientes
                </Typography>
            </StyledBox>

            <Grid container spacing={3}>
                {statistics.map((stat) => (
                <Grid item xs={12} sm={6} md={4} key={stat.environment.id}>
                    <Card>
                        <Typography variant="h6" gutterBottom>
                            {stat.environment.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            {typeLabels[stat.environment.type]} • Capacidade: {stat.environment.capacity}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                            <Typography 
                                variant="h4" 
                                color={stat.currentOccupancy >= stat.environment.capacity ? 'error' : 'primary'}
                            >
                                {stat.currentOccupancy}/{stat.environment.capacity}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Ocupação: {stat.occupancyRate.toFixed(1)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Vagas disponíveis: {stat.availableSpots}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>
                ))}
            </Grid>
        </>
    )
}

