import api from './api'

export interface RegisterData {
    email: string
    password: string
    name: string
    role?: 'student' | 'admin'
}

export interface LoginData {
    email: string
    password: string
}

export interface User {
    id: string
    email: string
    name: string
    role: 'student' | 'admin'
}

export interface AuthResponse {
    success: boolean
    message: string
    data: {
        user: User
        token: string
    }
}

export const authService = {
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register', data)
        return response.data
    },

    async login(data: LoginData): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/login', data)
        return response.data
    },
}

