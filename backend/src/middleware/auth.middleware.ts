import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

export interface AuthRequest extends Request {
    userId?: string;
    userRole?: string;
}

export const authenticate = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Token não fornecido', 401);
        }

        const token = authHeader.substring(7);
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error('JWT_SECRET não configurado');
        }

        const decoded = jwt.verify(token, secret) as { userId: string; role: string };
        req.userId = decoded.userId;
        req.userRole = decoded.role;

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            throw new AppError('Token inválido', 401);
        }
        throw error;
    }
};

export const requireAdmin = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    if (req.userRole !== 'admin') {
        throw new AppError('Acesso negado. Apenas administradores.', 403);
    }
    next();
};

