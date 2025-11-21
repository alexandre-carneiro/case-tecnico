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
import { studentService, Student } from '../../services/studentService'
import { useAuth } from '../../contexts/AuthContext'

const StyledBox = styled(Box)`
    margin-bottom: 24px;
`


export const Students: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([])
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingStudent, setEditingStudent] = useState<Student | null>(null)
    const [editName, setEditName] = useState('')
    const [editEmail, setEditEmail] = useState('')
    const [editPassword, setEditPassword] = useState('')
    const [editError, setEditError] = useState('')
    const [editSubmitting, setEditSubmitting] = useState(false)
    
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [deletingStudent, setDeletingStudent] = useState<Student | null>(null)
    const [deleteSubmitting, setDeleteSubmitting] = useState(false)
    
    const [createDialogOpen, setCreateDialogOpen] = useState(false)
    
    const { isAdmin } = useAuth()
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))

    useEffect(() => {
        loadStudents()
    }, [])

    const loadStudents = async () => {
        setLoading(true)
        setError('')
        try {
            const data = await studentService.getStudents()
            setStudents(data)
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao carregar estudantes')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (password.length < 6) {
            setError('A senha deve ter no mínimo 6 caracteres')
            return
        }

        setSubmitting(true)

        try {
            await studentService.createStudent({ name, email, password })
            setSuccess('Estudante cadastrado com sucesso!')
            setName('')
            setEmail('')
            setPassword('')
            setCreateDialogOpen(false)
            await loadStudents()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao cadastrar estudante')
        } finally {
            setSubmitting(false)
        }
    }

    const handleCreateOpen = () => {
        setName('')
        setEmail('')
        setPassword('')
        setError('')
        setSuccess('')
        setCreateDialogOpen(true)
    }

    const handleEdit = (student: Student) => {
        setEditingStudent(student)
        setEditName(student.name)
        setEditEmail(student.email)
        setEditPassword('')
        setEditError('')
        setEditDialogOpen(true)
    }

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingStudent) return

        setEditError('')

        if (editPassword && editPassword.length < 6) {
            setEditError('A senha deve ter no mínimo 6 caracteres')
            return
        }

        setEditSubmitting(true)

        try {
            const updateData: { name: string; email: string; password?: string } = {
                name: editName,
                email: editEmail,
            }
            if (editPassword) {
                updateData.password = editPassword
            }
            await studentService.updateStudent(editingStudent.id, updateData)
            setEditDialogOpen(false)
            setSuccess('Estudante atualizado com sucesso!')
            await loadStudents()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setEditError(error.response?.data?.message || 'Erro ao atualizar estudante')
        } finally {
            setEditSubmitting(false)
        }
    }

    const handleDelete = (student: Student) => {
        setDeletingStudent(student)
        setDeleteDialogOpen(true)
    }

    const handleDeleteConfirm = async () => {
        if (!deletingStudent) return

        setDeleteSubmitting(true)

        try {
            await studentService.deleteStudent(deletingStudent.id)
            setDeleteDialogOpen(false)
            setSuccess('Estudante excluído com sucesso!')
            await loadStudents()
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao excluir estudante')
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
                    Estudantes
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Gerenciamento de estudantes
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
                        Lista de Estudantes
                    </Typography>
                    {isAdmin && (
                        <Button
                            variant="contained"
                            onClick={handleCreateOpen}
                            fullWidth={isMobile}
                        >
                            Cadastrar Estudante
                        </Button>
                    )}
                </Box>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : students.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                        Nenhum estudante cadastrado.
                    </Typography>
                ) : isMobile ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {students.map((student) => (
                            <Card key={student.id} sx={{ p: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                                    <Box>
                                        <Typography variant="h6" gutterBottom>
                                            {student.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {student.email}
                                        </Typography>
                                    </Box>
                                    {isAdmin && (
                                        <Box>
                                            <Tooltip title="Editar">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleEdit(student)}
                                                    aria-label="editar"
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Excluir">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDelete(student)}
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
                                            Cadastrado por:
                                        </Typography>
                                        <Typography variant="body2">
                                            {student.createdBy ? student.createdBy.name : '-'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Data de Cadastro:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(student.createdAt)}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Editado por:
                                        </Typography>
                                        <Typography variant="body2">
                                            {student.updatedBy ? student.updatedBy.name : '-'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Última Atualização:
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(student.updatedAt)}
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
                                    <TableCell><strong>Email</strong></TableCell>
                                    <TableCell><strong>Data de Cadastro</strong></TableCell>
                                    <TableCell><strong>Cadastrado por</strong></TableCell>
                                    <TableCell><strong>Última Atualização</strong></TableCell>
                                    <TableCell><strong>Editado por</strong></TableCell>
                                    {isAdmin && <TableCell><strong>Ações</strong></TableCell>}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {students.map((student) => (
                                    <TableRow key={student.id}>
                                        <TableCell>{student.name}</TableCell>
                                        <TableCell>{student.email}</TableCell>
                                        <TableCell>{formatDate(student.createdAt)}</TableCell>
                                        <TableCell>
                                            {student.createdBy ? student.createdBy.name : '-'}
                                        </TableCell>
                                        <TableCell>{formatDate(student.updatedAt)}</TableCell>
                                        <TableCell>
                                            {student.updatedBy ? student.updatedBy.name : '-'}
                                        </TableCell>
                                        {isAdmin && (
                                            <TableCell>
                                                <Tooltip title="Editar">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => handleEdit(student)}
                                                        aria-label="editar"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Excluir">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(student)}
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
                    <DialogTitle>Cadastrar Novo Estudante</DialogTitle>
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
                                <FormField
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={email}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <FormField
                                    label="Senha"
                                    name="password"
                                    type="password"
                                    value={password}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                                    required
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
                    <DialogTitle>Editar Estudante</DialogTitle>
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
                                <FormField
                                    label="Email"
                                    name="editEmail"
                                    type="email"
                                    value={editEmail}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditEmail(e.target.value)}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <FormField
                                    label="Nova Senha (deixe em branco para não alterar)"
                                    name="editPassword"
                                    type="password"
                                    value={editPassword}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditPassword(e.target.value)}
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

            {/* Dialog de Confirmação de Exclusão */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Confirmar Exclusão</DialogTitle>
                <DialogContent>
                    <Typography>
                        Tem certeza que deseja excluir o estudante <strong>{deletingStudent?.name}</strong>?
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

