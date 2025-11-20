import { Router } from 'express';
import {
    registerEntry,
    registerExit,
    getPresences,
    getPresenceById,
    getPresencesByEnvironment,
    getPresencesByUser,
    getOccupancyStatistics,
} from '../controllers/presence.controller';
import { authenticate } from '../middleware/auth.middleware';

export const presenceRoutes = Router();

presenceRoutes.use(authenticate);

presenceRoutes.post('/entrada', registerEntry);
presenceRoutes.post('/saida', registerExit);
presenceRoutes.get('/', getPresences);
presenceRoutes.get('/estatisticas', getOccupancyStatistics);
presenceRoutes.get('/ambiente/:environmentId', getPresencesByEnvironment);
presenceRoutes.get('/user/:userId', getPresencesByUser);
presenceRoutes.get('/:id', getPresenceById);

