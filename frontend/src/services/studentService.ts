import api from './api'

export interface CreatedBy {
    id: string
    name: string
    email: string
}

export interface Student {
    id: string
    email: string
    name: string
    createdAt: string
    updatedAt: string | null
    createdBy: CreatedBy | null
    updatedBy: CreatedBy | null
}

export interface CreateStudentData {
    email: string
    password: string
    name: string
}

export interface StudentsResponse {
    success: boolean
    data: Student[]
}

export interface StudentResponse {
    success: boolean
    data: Student
    message?: string
}

export const studentService = {
    async getStudents(): Promise<Student[]> {
        const response = await api.get<StudentsResponse>('/students')
        return response.data.data
    },

    async getStudentById(id: string): Promise<Student> {
        const response = await api.get<StudentResponse>(`/students/${id}`)
        return response.data.data
    },

    async createStudent(data: CreateStudentData): Promise<Student> {
        const response = await api.post<StudentResponse>('/students', data)
        return response.data.data
    },

    async updateStudent(id: string, data: Partial<CreateStudentData>): Promise<Student> {
        const response = await api.put<StudentResponse>(`/students/${id}`, data)
        return response.data.data
    },

    async deleteStudent(id: string): Promise<void> {
        await api.delete(`/students/${id}`)
    },
}

