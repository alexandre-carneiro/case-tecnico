import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const createEnvironmentSchema = z.object({
    name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
    type: z.enum(['sala_aula', 'laboratorio', 'sala_estudos']),
    capacity: z.number().int().positive('Capacidade deve ser um número positivo'),
});

const updateEnvironmentSchema = z.object({
    name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').optional(),
    type: z.enum(['sala_aula', 'laboratorio', 'sala_estudos']).optional(),
    capacity: z.number().int().positive('Capacidade deve ser um número positivo').optional(),
});

export const getEnvironments = async (req: Request, res: Response) => {
    const environments = await prisma.environment.findMany({
        orderBy: { name: 'asc' },
        select: {
            id: true,
            name: true,
            type: true,
            capacity: true,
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

    res.json({
        success: true,
        data: environments,
    });
};

export const getEnvironmentById = async (req: Request, res: Response) => {
    const { id } = req.params;

    const environment = await prisma.environment.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            type: true,
            capacity: true,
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

    if (!environment) {
        throw new AppError('Ambiente não encontrado', 404);
    }

    res.json({
        success: true,
        data: environment,
    });
};

export const createEnvironment = async (req: AuthRequest, res: Response) => {
    const data = createEnvironmentSchema.parse(req.body);

    if (!req.userId) {
        throw new AppError('Usuário não autenticado', 401);
    }

    const environment = await prisma.environment.create({
        data: {
            ...data,
            createdById: req.userId,
        },
        select: {
            id: true,
            name: true,
            type: true,
            capacity: true,
            createdAt: true,
            updatedAt: true,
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
        message: 'Ambiente criado com sucesso',
        data: environment,
    });
};

export const updateEnvironment = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = updateEnvironmentSchema.parse(req.body);

    if (!req.userId) {
        throw new AppError('Usuário não autenticado', 401);
    }

    const environment = await prisma.environment.findUnique({
        where: { id },
    });

    if (!environment) {
        throw new AppError('Ambiente não encontrado', 404);
    }

    const updatedEnvironment = await prisma.environment.update({
        where: { id },
        data: {
            ...data,
            updatedById: req.userId,
            updatedAt: new Date(),
        },
        select: {
            id: true,
            name: true,
            type: true,
            capacity: true,
            createdAt: true,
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
        message: 'Ambiente atualizado com sucesso',
        data: updatedEnvironment,
    });
};

export const deleteEnvironment = async (req: Request, res: Response) => {
    const { id } = req.params;

    const environment = await prisma.environment.findUnique({
        where: { id },
    });

    if (!environment) {
        throw new AppError('Ambiente não encontrado', 404);
    }

    await prisma.environment.delete({
        where: { id },
    });

    res.json({
        success: true,
        message: 'Ambiente deletado com sucesso',
    });
};

