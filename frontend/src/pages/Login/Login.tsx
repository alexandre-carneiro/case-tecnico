import { useState, useEffect, useRef } from 'react'
import { Container, Box, Typography, Alert } from '@mui/material'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FormField } from '../../components/molecules/FormField'
import { Button } from '../../components/atoms/Button'
import { Card } from '../../components/molecules/Card'
import { Link } from '../../components/atoms/Link'
import styled from 'styled-components'

const LoginContainer = styled(Container)`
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

export const Login: React.FC = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const hasProcessedRegistered = useRef(false)

    useEffect(() => {
        const registered = searchParams.get('registered')
        if (registered === 'true' && !hasProcessedRegistered.current) {
            setSuccess(
                'Conta criada com sucesso! Faça login para continuar.\n\n'+
                '***OBS: A mensagem/ação deveria ser algo do tipo "Cadastro em analise, aguarde a confirmação do administrador", porém para testes está sendo criado diretamente***'
            )
            hasProcessedRegistered.current = true
            const newSearchParams = new URLSearchParams(searchParams)
            newSearchParams.delete('registered')
            setSearchParams(newSearchParams, { replace: true })
        }
    }, [searchParams, setSearchParams])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await login(email, password)
            navigate('/')
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao fazer login')
        } finally {
            setLoading(false)
        }
    }

    return (
        <LoginContainer>
            <StyledBox>
                <Card>
                    <Typography variant="h4" component="h1" gutterBottom align="center">
                        Login
                    </Typography>
                    {success && (
                        <Alert severity="success" sx={{ mb: 2, whiteSpace: 'pre-line' }}>
                            {success}
                        </Alert>
                    )}
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}
                    <form onSubmit={handleSubmit}>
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
                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            disabled={loading}
                            sx={{ mt: 2 }}
                        >
                            {loading ? 'Entrando...' : 'Entrar'}
                        </Button>
                    </form>

                    <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }} align="center">
                        Não tem conta? <Link to="/register">Se cadastre aqui</Link>
                    </Typography>
                </Card>
            </StyledBox>
        </LoginContainer>
    )
}

