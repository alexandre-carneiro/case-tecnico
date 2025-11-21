import { Request, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const createStudentSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
    name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
});

const updateStudentSchema = z.object({
    email: z.string().email('Email inválido').optional(),
    name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').optional(),
    password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres').optional(),
});

export const getStudents = async (req: Request, res: Response) => {
    const students = await prisma.user.findMany({
        where: { role: 'student' },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            updatedAt: true,
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            updatedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    res.json({
        success: true,
        data: students,
    });
};

export const getStudentById = async (req: Request, res: Response) => {
    const { id } = req.params;

    const student = await prisma.user.findFirst({
        where: {
        id,
        role: 'student',
        },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            updatedAt: true,
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            updatedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    if (!student) {
        throw new AppError('Aluno não encontrado', 404);
    }

    res.json({
        success: true,
        data: student,
    });
};

export const createStudent = async (req: AuthRequest, res: Response) => {
    const data = createStudentSchema.parse(req.body);

    if (!req.userId) {
        throw new AppError('Usuário não autenticado', 401);
    }

    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new AppError('Email já cadastrado', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const student = await prisma.user.create({
        data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: 'student',
        createdById: req.userId,
        },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    res.status(201).json({
        success: true,
        message: 'Aluno criado com sucesso',
        data: student,
    });
};

export const updateStudent = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = updateStudentSchema.parse(req.body);

    if (!req.userId) {
        throw new AppError('Usuário não autenticado', 401);
    }

    const student = await prisma.user.findFirst({
        where: {
        id,
        role: 'student',
        },
    });

    if (!student) {
        throw new AppError('Aluno não encontrado', 404);
    }

    const updateData: any = {};
    if (data.email) updateData.email = data.email;
    if (data.name) updateData.name = data.name;
    if (data.password) {
        updateData.password = await bcrypt.hash(data.password, 10);
    }
    updateData.updatedById = req.userId;
    updateData.updatedAt = new Date();

    const updatedStudent = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
            id: true,
            email: true,
            name: true,
            updatedAt: true,
            updatedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    res.json({
        success: true,
        message: 'Aluno atualizado com sucesso',
        data: updatedStudent,
    });
};

export const deleteStudent = async (req: Request, res: Response) => {
    const { id } = req.params;

    const student = await prisma.user.findFirst({
        where: {
            id,
            role: 'student',
        },
    });

    if (!student) {
        throw new AppError('Aluno não encontrado', 404);
    }

    await prisma.user.delete({
        where: { id },
    });

    res.json({
        success: true,
        message: 'Aluno deletado com sucesso',
    });
};

