import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const registerEntrySchema = z.object({
    environmentId: z.string().min(1, 'ID do ambiente é obrigatório'),
});

const registerExitSchema = z.object({
    presenceId: z.string().min(1, 'ID da presença é obrigatório'),
});

export const registerEntry = async (req: AuthRequest, res: Response) => {
    const { environmentId } = registerEntrySchema.parse(req.body);
    const userId = req.userId!;

    const environment = await prisma.environment.findUnique({
        where: { id: environmentId },
    });

    if (!environment) {
        throw new AppError('Ambiente não encontrado', 404);
    }

    const activePresences = await prisma.presence.findMany({
        where: {
            userId,
            exitTime: null,
        },
        include: {
            environment: {
                select: {
                    name: true,
                },
            },
        },
    });

    if (activePresences.length > 0) {
        const sameEnvironment = activePresences.find((p) => p.environmentId === environmentId);
        if (sameEnvironment) {
            throw new AppError('Você já está registrado neste ambiente', 400);
        }

        if (activePresences.length > 1) {
            throw new AppError(
                'Erro de integridade: múltiplas presenças ativas detectadas. Entre em contato com o administrador.',
                500
            );
        }

        const otherEnvironment = activePresences[0];
        throw new AppError(
            `Você já possui uma presença ativa no ambiente "${otherEnvironment.environment.name}". Registre a saída antes de entrar em outro ambiente.`,
            400
        );
    }

    const currentOccupancy = await prisma.presence.count({
        where: {
            environmentId,
            exitTime: null,
        },
    });

    if (currentOccupancy >= environment.capacity) {
        throw new AppError('Ambiente está lotado', 400);
    }

    const presence = await prisma.presence.create({
        data: {
            userId,
            environmentId,
        },
        include: {
        environment: true,
        user: {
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
        message: 'Entrada registrada com sucesso',
        data: presence,
    });
};

export const registerExit = async (req: AuthRequest, res: Response) => {
    const { presenceId } = registerExitSchema.parse(req.body);
    const userId = req.userId!;

    const presence = await prisma.presence.findFirst({
        where: {
        id: presenceId,
        userId,
        exitTime: null,
        },
    });

    if (!presence) {
        throw new AppError('Presença não encontrada ou já finalizada', 404);
    }

    const updatedPresence = await prisma.presence.update({
        where: { id: presenceId },
        data: {
            exitTime: new Date(),
        },
        include: {
            environment: true,
            user: {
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
        message: 'Saída registrada com sucesso',
        data: updatedPresence,
    });
};

export const getPresences = async (req: AuthRequest, res: Response) => {
    const userId = req.userId!
    const userRole = req.userRole!

    const whereClause = userRole === 'student' 
        ? { userId }
        : {}

    const presences = await prisma.presence.findMany({
        where: whereClause,
        include: {
            environment: true,
            user: {
                select: {
                id: true,
                name: true,
                email: true,
                },
            },
        },
        orderBy: { entryTime: 'desc' },
    });

    res.json({
        success: true,
        data: presences,
    });
};

export const getPresenceById = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.userId!
    const userRole = req.userRole!

    const presence = await prisma.presence.findUnique({
        where: { id },
        include: {
            environment: true,
            user: {
                select: {
                id: true,
                name: true,
                email: true,
                },
            },
        },
    });

    if (!presence) {
        throw new AppError('Presença não encontrada', 404);
    }

    // Estudantes só podem ver suas próprias presenças
    if (userRole === 'student' && presence.userId !== userId) {
        throw new AppError('Acesso negado', 403);
    }

    res.json({
        success: true,
        data: presence,
    });
};

export const getPresencesByEnvironment = async (req: AuthRequest, res: Response) => {
    const { environmentId } = req.params;
    const userId = req.userId!
    const userRole = req.userRole!

    // Estudantes só veem suas próprias presenças no ambiente, admins veem todas
    const whereClause = userRole === 'student'
        ? { environmentId, userId }
        : { environmentId }

    const presences = await prisma.presence.findMany({
        where: whereClause,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            environment: true,
        },
        orderBy: { entryTime: 'desc' },
    });

    res.json({
        success: true,
        data: presences,
    });
};

export const getPresencesByUser = async (req: AuthRequest, res: Response) => {
    const { userId: requestedUserId } = req.params;
    const userId = req.userId!
    const userRole = req.userRole!

    // Estudantes só podem ver suas próprias presenças, admins podem ver de qualquer usuário
    if (userRole === 'student' && requestedUserId !== userId) {
        throw new AppError('Acesso negado', 403);
    }

    const presences = await prisma.presence.findMany({
        where: { userId: requestedUserId },
        include: {
            environment: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: { entryTime: 'desc' },
    });

    res.json({
        success: true,
        data: presences,
    });
};

export const getOccupancyStatistics = async (req: Request, res: Response) => {
    const environments = await prisma.environment.findMany({
        include: {
            presences: {
                where: {
                    exitTime: null,
                },
            },
        },
    });

    const statistics = environments.map((environment: { id: string; name: string; type: string; capacity: number; presences: any[] }) => {
        const currentOccupancy = environment.presences.length;
        const occupancyRate = (currentOccupancy / environment.capacity) * 100;

        return {
        environment: {
            id: environment.id,
            name: environment.name,
            type: environment.type,
            capacity: environment.capacity,
        },
        currentOccupancy,
        availableSpots: environment.capacity - currentOccupancy,
        occupancyRate: Math.round(occupancyRate * 100) / 100,
        };
    });

    res.json({
        success: true,
        data: statistics,
    });
};

