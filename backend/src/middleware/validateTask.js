import mongoose from 'mongoose';
import { PRIORITIES } from '../models/Task.js';

/**
 * Validate that the :id route parameter is a valid MongoDB ObjectId.
 */
export function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID format.' });
  }
  return next();
}

function validateTaskFields(body, { requireTitle }) {
  const errors = {};

  if (requireTitle || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.title = 'Task title is required and cannot be empty.';
    } else if (body.title.trim().length > 120) {
      errors.title = 'Task title must be at most 120 characters.';
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.description = 'Description must be a text string.';
    } else if (body.description.trim().length > 1000) {
      errors.description = 'Description must be at most 1000 characters.';
    }
  }

  if (body.priority !== undefined) {
    const normalized = typeof body.priority === 'string' ? body.priority.trim().toLowerCase() : '';
    if (!PRIORITIES.includes(normalized)) {
      errors.priority = 'Priority must be low, medium, or high.';
    }
  }

  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    errors.completed = 'Completed status must be a boolean.';
  }

  return errors;
}

/**
 * Validate request payload when creating a new task.
 */
export function validateCreateTask(req, res, next) {
  const errors = validateTaskFields(req.body || {}, { requireTitle: true });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: Object.values(errors)[0],
      errors,
    });
  }
  return next();
}

/**
 * Validate request payload when updating an existing task.
 */
export function validateUpdateTask(req, res, next) {
  const body = req.body || {};
  const hasUpdatableField =
    body.title !== undefined ||
    body.description !== undefined ||
    body.priority !== undefined ||
    body.completed !== undefined;

  if (!hasUpdatableField) {
    return res.status(400).json({
      message: 'Provide at least one field to update (title, description, priority, or completed).',
    });
  }

  const errors = validateTaskFields(body, { requireTitle: false });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: Object.values(errors)[0],
      errors,
    });
  }
  return next();
}

