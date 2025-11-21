import { useState } from 'react'
import { Container, Box, Typography, Alert } from '@mui/material'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { FormField } from '../../components/molecules/FormField'
import { Button } from '../../components/atoms/Button'
import { Card } from '../../components/molecules/Card'
import { Link } from '../../components/atoms/Link'
import styled from 'styled-components'

const RegisterContainer = styled(Container)`
    && {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        padding: 16px;
    }
`

const StyledBox = styled(Box)`
    width: 100%;
    max-width: 400px;
`

export const Register: React.FC = () => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const { register } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (password !== confirmPassword) {
            setError('As senhas não coincidem')
            return
        }

        if (password.length < 6) {
            setError('A senha deve ter no mínimo 6 caracteres')
            return
        }

        setLoading(true)

        try {
            await register(name, email, password)
            navigate('/login?registered=true')
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao criar conta')
        } finally {
            setLoading(false)
        }
    }

    return (
        <RegisterContainer>
            <StyledBox>
                <Card>
                    <Typography variant="h4" component="h1" gutterBottom align="center">
                        Cadastro
                    </Typography>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}
                    <form onSubmit={handleSubmit}>
                        <FormField
                            label="Nome"
                            name="name"
                            type="text"
                            value={name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                            required
                        />
                        <FormField
                            label="Email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                            required
                        />
                        <FormField
                            label="Senha"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            required
                        />
                        <FormField
                            label="Confirmar Senha"
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                            required
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            disabled={loading}
                            sx={{ mt: 2 }}
                        >
                            {loading ? 'Cadastrando...' : 'Cadastrar'}
                        </Button>
                    </form>

                    <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }} align="center">
                        Já tem conta? <Link to="/login">Faça login aqui</Link>
                    </Typography>
                </Card>
            </StyledBox>
        </RegisterContainer>
    )
}
