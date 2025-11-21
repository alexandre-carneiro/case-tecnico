import { useState, useEffect, useCallback } from 'react'
import {
    Typography,
    Box,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Tooltip,
    useMediaQuery,
    useTheme,
    Divider,
    Chip,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from '@mui/material'
import ExitToAppIcon from '@mui/icons-material/ExitToApp'
import LoginIcon from '@mui/icons-material/Login'
import styled from 'styled-components'
import { Button } from '../../components/atoms/Button'
import { Card } from '../../components/molecules/Card'
import { presenceService, Presence } from '../../services/presenceService'
import { environmentService, Environment } from '../../services/environmentService'
import { useAuth } from '../../contexts/AuthContext'

const StyledBox = styled(Box)`
    margin-bottom: 24px;
`

const typeLabels: Record<string, string> = {
    sala_aula: 'Sala de Aula',
    laboratorio: 'Laboratório',
    sala_estudos: 'Sala de Estudos',
}

export const Presences: React.FC = () => {
    const [presences, setPresences] = useState<Presence[]>([])
    const [environments, setEnvironments] = useState<Environment[]>([])
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [entryDialogOpen, setEntryDialogOpen] = useState(false)
    const [selectedEnvironmentId, setSelectedEnvironmentId] = useState('')
    const [filterEnvironment, setFilterEnvironment] = useState<string>('all')
    const [filterStatus, setFilterStatus] = useState<string>('all')

    const { user } = useAuth()
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))

    const loadPresences = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            let data = await presenceService.getPresences()

            if (filterEnvironment !== 'all') {
                data = data.filter((p) => p.environmentId === filterEnvironment)
            }

            if (filterStatus === 'active') {
                data = data.filter((p) => p.exitTime === null)
            } else if (filterStatus === 'finished') {
                data = data.filter((p) => p.exitTime !== null)
            }

            setPresences(data)
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao carregar presenças')
        } finally {
            setLoading(false)
        }
    }, [filterEnvironment, filterStatus])

    useEffect(() => {
        loadPresences()
        loadEnvironments()
    }, [loadPresences])

    useEffect(() => {
        loadPresences()
    }, [filterEnvironment, filterStatus, loadPresences])

    const loadEnvironments = async () => {
        try {
            const data = await environmentService.getEnvironments()
            setEnvironments(data)
        } catch (err: unknown) {
            console.error('Erro ao carregar ambientes:', err)
        }
    }

    const handleEntryOpen = () => {
        setSelectedEnvironmentId('')
        setError('')
        setSuccess('')
        setEntryDialogOpen(true)
    }

    const handleEntrySubmit = async () => {
        if (!selectedEnvironmentId) {
            setError('Selecione um ambiente')
            return
        }

        setSubmitting(true)
        setError('')

        try {
            await presenceService.registerEntry({ environmentId: selectedEnvironmentId })
            setSuccess('Entrada registrada com sucesso!')
            setEntryDialogOpen(false)
            await loadPresences()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao registrar entrada')
        } finally {
            setSubmitting(false)
        }
    }

    const handleExit = async (presenceId: string) => {
        setSubmitting(true)
        setError('')
        setSuccess('')

        try {
            await presenceService.registerExit({ presenceId })
            setSuccess('Saída registrada com sucesso!')
            await loadPresences()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao registrar saída')
        } finally {
            setSubmitting(false)
        }
    }

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '-'
        const date = new Date(dateString)
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const getActivePresencesForUser = () => {
        if (!user) return []
        return presences.filter((p) => p.userId === user.id && p.exitTime === null)
    }

    const activePresences = getActivePresencesForUser()

    return (
        <>
            <StyledBox>
                <Typography variant="h4" component="h1" gutterBottom>
                    Presenças
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Registro de entrada e saída dos ambientes
                </Typography>
            </StyledBox>

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                    {success}
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            <Card sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 2 }}>
                    <Button
                        variant="contained"
                        startIcon={<LoginIcon />}
                        onClick={handleEntryOpen}
                        fullWidth={isMobile}
                    >
                        Registrar Entrada
                    </Button>
                    {activePresences.length > 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: { xs: '100%', sm: 'auto' } }}>
                            {activePresences.map((presence) => (
                                <Button
                                    key={presence.id}
                                    variant="outlined"
                                    color="error"
                                    startIcon={<ExitToAppIcon />}
                                    onClick={() => handleExit(presence.id)}
                                    disabled={submitting}
                                    fullWidth={isMobile}
                                >
                                    Registrar Saída - {presence.environment.name}
                                </Button>
                            ))}
                        </Box>
                    )}
                </Box>

                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Filtrar por Ambiente</InputLabel>
                            <Select
                                value={filterEnvironment}
                                label="Filtrar por Ambiente"
                                onChange={(e) => setFilterEnvironment(e.target.value)}
                            >
                                <MenuItem value="all">Todos</MenuItem>
                                {environments.map((env) => (
                                    <MenuItem key={env.id} value={env.id}>
                                        {env.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Filtrar por Status</InputLabel>
                            <Select
                                value={filterStatus}
                                label="Filtrar por Status"
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <MenuItem value="all">Todas</MenuItem>
                                <MenuItem value="active">Apenas Ativas</MenuItem>
                                <MenuItem value="finished">Apenas Finalizadas</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Card>

            <Card>
                <Typography variant="h6" component="h2" gutterBottom>
                    Lista de Presenças
                </Typography>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : presences.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                        Nenhuma presença encontrada.
                    </Typography>
                ) : isMobile ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {presences.map((presence) => (
                            <Card key={presence.id} sx={{ p: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                                    <Box>
                                        <Typography variant="h6" gutterBottom>
                                            {presence.user.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {presence.environment.name} • {typeLabels[presence.environment.type] || presence.environment.type}
                                        </Typography>
                                    </Box>
                                    <Chip
                                        label={presence.exitTime === null ? 'Ativa' : 'Finalizada'}
                                        color={presence.exitTime === null ? 'success' : 'default'}
                                        size="small"
                                    />
                                </Box>
                                <Divider sx={{ my: 1 }} />
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Entrada:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(presence.entryTime)}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Saída:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(presence.exitTime)}
                                        </Typography>
                                    </Grid>
                                    {user && presence.userId === user.id && presence.exitTime === null && (
                                        <Grid item xs={12}>
                                            <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                startIcon={<ExitToAppIcon />}
                                                onClick={() => handleExit(presence.id)}
                                                disabled={submitting}
                                                fullWidth
                                            >
                                                Registrar Saída
                                            </Button>
                                        </Grid>
                                    )}
                                </Grid>
                            </Card>
                        ))}
                    </Box>
                ) : (
                    <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Usuário</strong></TableCell>
                                    <TableCell><strong>Ambiente</strong></TableCell>
                                    <TableCell><strong>Tipo</strong></TableCell>
                                    <TableCell><strong>Entrada</strong></TableCell>
                                    <TableCell><strong>Saída</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell><strong>Ações</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {presences.map((presence) => (
                                    <TableRow key={presence.id}>
                                        <TableCell>{presence.user.name}</TableCell>
                                        <TableCell>{presence.environment.name}</TableCell>
                                        <TableCell>{typeLabels[presence.environment.type] || presence.environment.type}</TableCell>
                                        <TableCell>{formatDate(presence.entryTime)}</TableCell>
                                        <TableCell>{formatDate(presence.exitTime)}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={presence.exitTime === null ? 'Ativa' : 'Finalizada'}
                                                color={presence.exitTime === null ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {user && presence.userId === user.id && presence.exitTime === null && (
                                                <Tooltip title="Registrar Saída">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleExit(presence.id)}
                                                        disabled={submitting}
                                                        aria-label="registrar saída"
                                                    >
                                                        <ExitToAppIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Card>

            <Dialog
                open={entryDialogOpen}
                onClose={() => setEntryDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                fullScreen={isMobile}
            >
                <DialogTitle>Registrar Entrada</DialogTitle>
                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2, mt: 2 }}>
                            {error}
                        </Alert>
                    )}
                    <Box sx={{ mt: 2 }}>
                        <FormControl fullWidth required>
                            <InputLabel>Ambiente</InputLabel>
                            <Select
                                value={selectedEnvironmentId}
                                label="Ambiente"
                                onChange={(e) => setSelectedEnvironmentId(e.target.value)}
                            >
                                {environments.map((env) => (
                                    <MenuItem key={env.id} value={env.id}>
                                        {env.name} - {typeLabels[env.type] || env.type} (Capacidade: {env.capacity})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEntryDialogOpen(false)} disabled={submitting}>
                        Cancelar
                    </Button>
                    <Button onClick={handleEntrySubmit} variant="contained" disabled={submitting || !selectedEnvironmentId}>
                        {submitting ? 'Registrando...' : 'Registrar Entrada'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}
