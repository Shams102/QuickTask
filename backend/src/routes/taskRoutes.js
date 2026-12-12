import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  toggleTaskCompletion,
  updateTask,
} from '../controllers/taskController.js';
import {
  validateCreateTask,
  validateObjectId,
  validateUpdateTask,
} from '../middleware/validateTask.js';

const router = Router();

router.get('/', getTasks);
router.post('/', validateCreateTask, createTask);
router.get('/:id', validateObjectId, getTaskById);
router.put('/:id', validateObjectId, validateUpdateTask, updateTask);
router.patch('/:id', validateObjectId, validateUpdateTask, updateTask);
router.patch('/:id/toggle', validateObjectId, toggleTaskCompletion);
router.delete('/:id', validateObjectId, deleteTask);

export default router;

