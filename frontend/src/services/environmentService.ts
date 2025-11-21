import api from './api'

export type EnvironmentType = 'sala_aula' | 'laboratorio' | 'sala_estudos'

export interface CreatedBy {
    id: string
    name: string
    email: string
}

export interface Environment {
    id: string
    name: string
    type: EnvironmentType
    capacity: number
    createdAt: string
    updatedAt: string | null
    createdBy: CreatedBy | null
    updatedBy: CreatedBy | null
}

export interface CreateEnvironmentData {
    name: string
    type: EnvironmentType
    capacity: number
}

export interface EnvironmentsResponse {
    success: boolean
    data: Environment[]
}

export interface EnvironmentResponse {
    success: boolean
    data: Environment
    message?: string
}

export const environmentService = {
    async getEnvironments(): Promise<Environment[]> {
        const response = await api.get<EnvironmentsResponse>('/environments')
        return response.data.data
    },

    async getEnvironmentById(id: string): Promise<Environment> {
        const response = await api.get<EnvironmentResponse>(`/environments/${id}`)
        return response.data.data
    },

    async createEnvironment(data: CreateEnvironmentData): Promise<Environment> {
        const response = await api.post<EnvironmentResponse>('/environments', data)
        return response.data.data
    },

    async updateEnvironment(id: string, data: Partial<CreateEnvironmentData>): Promise<Environment> {
        const response = await api.put<EnvironmentResponse>(`/environments/${id}`, data)
        return response.data.data
    },

    async deleteEnvironment(id: string): Promise<void> {
        await api.delete(`/environments/${id}`)
    },
}

