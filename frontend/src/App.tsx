import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Dashboard } from './pages/Dashboard'
import { Students } from './pages/Students'
import { Environments } from './pages/Environments'
import { Presences } from './pages/Presences'
import { Layout } from './templates/Layout'

function PrivateRoute({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth()

    if (loading) {
        return <div>Carregando...</div>
    }

    return user ? <>{children}</> : <Navigate to="/login" />
}

function App() {
  return (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
            path="/"
            element={
            <PrivateRoute>
                <Layout />
            </PrivateRoute>
            }
        >
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="environments" element={<Environments />} />
            <Route path="presences" element={<Presences />} />
        </Route>
    </Routes>
  )
}

export default App

