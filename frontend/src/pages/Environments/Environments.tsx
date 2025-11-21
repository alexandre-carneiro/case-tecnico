import { useState, useEffect } from 'react'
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
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    useMediaQuery,
    useTheme,
    Divider
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import styled from 'styled-components'
import { FormField } from '../../components/molecules/FormField'
import { Button } from '../../components/atoms/Button'
import { Card } from '../../components/molecules/Card'
import { environmentService, Environment, EnvironmentType } from '../../services/environmentService'
import { useAuth } from '../../contexts/AuthContext'

const StyledBox = styled(Box)`
    margin-bottom: 24px;
`

const typeLabels: Record<EnvironmentType, string> = {
    sala_aula: 'Sala de Aula',
    laboratorio: 'Laboratório',
    sala_estudos: 'Sala de Estudos',
}

export const Environments: React.FC = () => {
    const [environments, setEnvironments] = useState<Environment[]>([])
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [name, setName] = useState('')
    const [type, setType] = useState<EnvironmentType>('sala_aula')
    const [capacity, setCapacity] = useState('')
    
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingEnvironment, setEditingEnvironment] = useState<Environment | null>(null)
    const [editName, setEditName] = useState('')
    const [editType, setEditType] = useState<EnvironmentType>('sala_aula')
    const [editCapacity, setEditCapacity] = useState('')
    const [editError, setEditError] = useState('')
    const [editSubmitting, setEditSubmitting] = useState(false)
    
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [deletingEnvironment, setDeletingEnvironment] = useState<Environment | null>(null)
    const [deleteSubmitting, setDeleteSubmitting] = useState(false)
    
    const [createDialogOpen, setCreateDialogOpen] = useState(false)
    
    const { isAdmin } = useAuth()
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))

    useEffect(() => {
        loadEnvironments()
    }, [])

    const loadEnvironments = async () => {
        setLoading(true)
        setError('')
        try {
            const data = await environmentService.getEnvironments()
            setEnvironments(data)
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao carregar ambientes')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const capacityNum = parseInt(capacity, 10)
        if (isNaN(capacityNum) || capacityNum <= 0) {
            setError('A capacidade deve ser um número positivo')
            return
        }

        setSubmitting(true)

        try {
            await environmentService.createEnvironment({ name, type, capacity: capacityNum })
            setSuccess('Ambiente cadastrado com sucesso!')
            setName('')
            setType('sala_aula')
            setCapacity('')
            setCreateDialogOpen(false)
            await loadEnvironments()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao cadastrar ambiente')
        } finally {
            setSubmitting(false)
        }
    }

    const handleCreateOpen = () => {
        setName('')
        setType('sala_aula')
        setCapacity('')
        setError('')
        setSuccess('')
        setCreateDialogOpen(true)
    }

    const handleEdit = (environment: Environment) => {
        setEditingEnvironment(environment)
        setEditName(environment.name)
        setEditType(environment.type)
        setEditCapacity(environment.capacity.toString())
        setEditError('')
        setEditDialogOpen(true)
    }

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingEnvironment) return

        setEditError('')

        const capacityNum = parseInt(editCapacity, 10)
        if (isNaN(capacityNum) || capacityNum <= 0) {
            setEditError('A capacidade deve ser um número positivo')
            return
        }

        setEditSubmitting(true)

        try {
            await environmentService.updateEnvironment(editingEnvironment.id, {
                name: editName,
                type: editType,
                capacity: capacityNum,
            })
            setEditDialogOpen(false)
            setSuccess('Ambiente atualizado com sucesso!')
            await loadEnvironments()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setEditError(error.response?.data?.message || 'Erro ao atualizar ambiente')
        } finally {
            setEditSubmitting(false)
        }
    }

    const handleDelete = (environment: Environment) => {
        setDeletingEnvironment(environment)
        setDeleteDialogOpen(true)
    }

    const handleDeleteConfirm = async () => {
        if (!deletingEnvironment) return

        setDeleteSubmitting(true)

        try {
            await environmentService.deleteEnvironment(deletingEnvironment.id)
            setDeleteDialogOpen(false)
            setSuccess('Ambiente excluído com sucesso!')
            await loadEnvironments()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao excluir ambiente')
            setDeleteDialogOpen(false)
        } finally {
            setDeleteSubmitting(false)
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

    return (
        <>
            <StyledBox>
                <Typography variant="h4" component="h1" gutterBottom>
                    Ambientes
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Gerenciamento de ambientes de ensino
                </Typography>
            </StyledBox>

            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            <Card>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 0 } }}>
                    <Typography variant="h6" component="h2">
                        Lista de Ambientes
                    </Typography>
                    {isAdmin && (
                        <Button
                            variant="contained"
                            onClick={handleCreateOpen}
                            fullWidth={isMobile}
                        >
                            Cadastrar Ambiente
                        </Button>
                    )}
                </Box>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : environments.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                        Nenhum ambiente cadastrado.
                    </Typography>
                ) : isMobile ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {environments.map((environment) => (
                            <Card key={environment.id} sx={{ p: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                                    <Box>
                                        <Typography variant="h6" gutterBottom>
                                            {environment.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {typeLabels[environment.type]}
                                        </Typography>
                                    </Box>
                                    {isAdmin && (
                                        <Box>
                                            <Tooltip title="Editar">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleEdit(environment)}
                                                    aria-label="editar"
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Excluir">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDelete(environment)}
                                                    aria-label="excluir"
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    )}
                                </Box>
                                <Divider sx={{ my: 1 }} />
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Capacidade:
                                        </Typography>
                                        <Typography variant="body2">
                                            {environment.capacity}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Data de Cadastro:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(environment.createdAt)}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Cadastrado por:
                                        </Typography>
                                        <Typography variant="body2">
                                            {environment.createdBy ? environment.createdBy.name : '-'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Última Atualização:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(environment.updatedAt)}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Editado por:
                                        </Typography>
                                        <Typography variant="body2">
                                            {environment.updatedBy ? environment.updatedBy.name : '-'}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Card>
                        ))}
                    </Box>
                ) : (
                    <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Nome</strong></TableCell>
                                    <TableCell><strong>Tipo</strong></TableCell>
                                    <TableCell><strong>Capacidade</strong></TableCell>
                                    <TableCell><strong>Data de Cadastro</strong></TableCell>
                                    <TableCell><strong>Cadastrado por</strong></TableCell>
                                    <TableCell><strong>Última Atualização</strong></TableCell>
                                    <TableCell><strong>Editado por</strong></TableCell>
                                    {isAdmin && <TableCell><strong>Ações</strong></TableCell>}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {environments.map((environment) => (
                                    <TableRow key={environment.id}>
                                        <TableCell>{environment.name}</TableCell>
                                        <TableCell>{typeLabels[environment.type]}</TableCell>
                                        <TableCell>{environment.capacity}</TableCell>
                                        <TableCell>{formatDate(environment.createdAt)}</TableCell>
                                        <TableCell>
                                            {environment.createdBy ? environment.createdBy.name : '-'}
                                        </TableCell>
                                        <TableCell>{formatDate(environment.updatedAt)}</TableCell>
                                        <TableCell>
                                            {environment.updatedBy ? environment.updatedBy.name : '-'}
                                        </TableCell>
                                        {isAdmin && (
                                            <TableCell>
                                                <Tooltip title="Editar">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => handleEdit(environment)}
                                                        aria-label="editar"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Excluir">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(environment)}
                                                        aria-label="excluir"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Card>

            <Dialog 
                open={createDialogOpen} 
                onClose={() => setCreateDialogOpen(false)} 
                maxWidth="sm" 
                fullWidth
                fullScreen={isMobile}
            >
                <form onSubmit={handleSubmit}>
                    <DialogTitle>Cadastrar Novo Ambiente</DialogTitle>
                    <DialogContent>
                        {error && (
                            <Alert severity="error" sx={{ mb: 2, mt: 2 }}>
                                {error}
                            </Alert>
                        )}
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <FormField
                                    label="Nome"
                                    name="name"
                                    type="text"
                                    value={name}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Box sx={{ mb: 2 }}>
                                    <FormControl fullWidth required>
                                        <InputLabel>Tipo</InputLabel>
                                        <Select
                                            value={type}
                                            label="Tipo"
                                            onChange={(e) => setType(e.target.value as EnvironmentType)}
                                        >
                                            <MenuItem value="sala_aula">Sala de Aula</MenuItem>
                                            <MenuItem value="laboratorio">Laboratório</MenuItem>
                                            <MenuItem value="sala_estudos">Sala de Estudos</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <FormField
                                    label="Capacidade"
                                    name="capacity"
                                    type="number"
                                    value={capacity}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCapacity(e.target.value)}
                                    required
                                    inputProps={{ min: 1 }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setCreateDialogOpen(false)} disabled={submitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="contained" disabled={submitting}>
                            {submitting ? 'Cadastrando...' : 'Cadastrar'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog 
                open={editDialogOpen} 
                onClose={() => setEditDialogOpen(false)} 
                maxWidth="sm" 
                fullWidth
                fullScreen={isMobile}
            >
                <form onSubmit={handleEditSubmit}>
                    <DialogTitle>Editar Ambiente</DialogTitle>
                    <DialogContent>
                        {editError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {editError}
                            </Alert>
                        )}
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <FormField
                                    label="Nome"
                                    name="editName"
                                    type="text"
                                    value={editName}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditName(e.target.value)}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Box sx={{ mb: 2 }}>
                                    <FormControl fullWidth required>
                                        <InputLabel>Tipo</InputLabel>
                                        <Select
                                            value={editType}
                                            label="Tipo"
                                            onChange={(e) => setEditType(e.target.value as EnvironmentType)}
                                        >
                                            <MenuItem value="sala_aula">Sala de Aula</MenuItem>
                                            <MenuItem value="laboratorio">Laboratório</MenuItem>
                                            <MenuItem value="sala_estudos">Sala de Estudos</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <FormField
                                    label="Capacidade"
                                    name="editCapacity"
                                    type="number"
                                    value={editCapacity}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditCapacity(e.target.value)}
                                    required
                                    inputProps={{ min: 1 }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setEditDialogOpen(false)} disabled={editSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="contained" disabled={editSubmitting}>
                            {editSubmitting ? 'Salvando...' : 'Salvar'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Confirmar Exclusão</DialogTitle>
                <DialogContent>
                    <Typography>
                        Tem certeza que deseja excluir o ambiente <strong>{deletingEnvironment?.name}</strong>?
                        <br />
                        Esta ação não pode ser desfeita.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleteSubmitting}>
                        Cancelar
                    </Button>
                    <Button 
                        onClick={handleDeleteConfirm} 
                        variant="contained" 
                        color="error" 
                        disabled={deleteSubmitting}
                    >
                        {deleteSubmitting ? 'Excluindo...' : 'Excluir'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}
