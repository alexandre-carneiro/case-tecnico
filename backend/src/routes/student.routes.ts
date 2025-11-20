import { Router } from 'express';
import {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
} from '../controllers/student.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

export const studentRoutes = Router();

studentRoutes.use(authenticate);

studentRoutes.get('/', getStudents);
studentRoutes.get('/:id', getStudentById);
studentRoutes.post('/', requireAdmin, createStudent);
studentRoutes.put('/:id', requireAdmin, updateStudent);
studentRoutes.delete('/:id', requireAdmin, deleteStudent);

