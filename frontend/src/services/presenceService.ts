import api from './api'

export interface User {
    id: string
    name: string
    email: string
}

export interface Environment {
    id: string
    name: string
    type: string
    capacity: number
}

export interface Presence {
    id: string
    userId: string
    environmentId: string
    entryTime: string
    exitTime: string | null
    createdAt: string
    updatedAt: string
    user: User
    environment: Environment
}

export interface RegisterEntryData {
    environmentId: string
}

export interface RegisterExitData {
    presenceId: string
}

export interface PresencesResponse {
    success: boolean
    data: Presence[]
}

export interface PresenceResponse {
    success: boolean
    data: Presence
    message?: string
}

export const presenceService = {
    async getPresences(): Promise<Presence[]> {
        const response = await api.get<PresencesResponse>('/presences')
        return response.data.data
    },

    async getPresenceById(id: string): Promise<Presence> {
        const response = await api.get<PresenceResponse>(`/presences/${id}`)
        return response.data.data
    },

    async registerEntry(data: RegisterEntryData): Promise<Presence> {
        const response = await api.post<PresenceResponse>('/presences/entrada', data)
        return response.data.data
    },

    async registerExit(data: RegisterExitData): Promise<Presence> {
        const response = await api.post<PresenceResponse>('/presences/saida', data)
        return response.data.data
    },

    async getPresencesByEnvironment(environmentId: string): Promise<Presence[]> {
        const response = await api.get<PresencesResponse>(`/presences/ambiente/${environmentId}`)
        return response.data.data
    },

    async getPresencesByUser(userId: string): Promise<Presence[]> {
        const response = await api.get<PresencesResponse>(`/presences/user/${userId}`)
        return response.data.data
    },
}

