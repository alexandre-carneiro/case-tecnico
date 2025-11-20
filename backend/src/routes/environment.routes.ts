import { Router } from 'express';
import {
    createEnvironment,
    getEnvironments,
    getEnvironmentById,
    updateEnvironment,
    deleteEnvironment,
} from '../controllers/environment.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

export const environmentRoutes = Router();

environmentRoutes.use(authenticate);

environmentRoutes.get('/', getEnvironments);
environmentRoutes.get('/:id', getEnvironmentById);
environmentRoutes.post('/', requireAdmin, createEnvironment);
environmentRoutes.put('/:id', requireAdmin, updateEnvironment);
environmentRoutes.delete('/:id', requireAdmin, deleteEnvironment);

