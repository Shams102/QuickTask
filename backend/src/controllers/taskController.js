import Task, { PRIORITIES } from '../models/Task.js';

/**
 * Compute aggregate task counts across the entire collection.
 */
async function getTaskStats() {
  const [total, completed] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ completed: true }),
  ]);

  return {
    total,
    completed,
    pending: total - completed,
  };
}

/**
 * GET /api/tasks
 * Retrieve tasks (with optional status, priority, and search filters) plus overall statistics.
 */
export async function getTasks(req, res, next) {
  try {
    const { status = 'all', priority, search } = req.query;
    const filter = {};

    if (status === 'pending') {
      filter.completed = false;
    } else if (status === 'completed') {
      filter.completed = true;
    } else if (status !== 'all') {
      return res.status(400).json({
        message: 'Invalid status filter. Allowed values: all, pending, completed.',
      });
    }

    if (priority && priority !== 'all') {
      const normalizedPriority = String(priority).toLowerCase();
      if (!PRIORITIES.includes(normalizedPriority)) {
        return res.status(400).json({
          message: 'Invalid priority filter. Allowed values: low, medium, high.',
        });
      }
      filter.priority = normalizedPriority;
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const [tasks, stats] = await Promise.all([
      Task.find(filter).sort({ completed: 1, createdAt: -1 }),
      getTaskStats(),
    ]);

    return res.status(200).json({ tasks, stats });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/tasks/:id
 * Retrieve a single task by ID.
 */
export async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/tasks
 * Create a new task and return it along with updated statistics.
 */
export async function createTask(req, res, next) {
  try {
    const { title, description = '', priority = 'medium' } = req.body;

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      priority: String(priority).trim().toLowerCase(),
    });

    const stats = await getTaskStats();
    return res.status(201).json({ task, stats });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT / PATCH /api/tasks/:id
 * Update an existing task's title, description, priority, or completion status.
 */
export async function updateTask(req, res, next) {
  try {
    const updates = {};

    if (req.body.title !== undefined) {
      updates.title = req.body.title.trim();
    }
    if (req.body.description !== undefined) {
      updates.description = req.body.description.trim();
    }
    if (req.body.priority !== undefined) {
      updates.priority = req.body.priority.trim().toLowerCase();
    }
    if (req.body.completed !== undefined) {
      updates.completed = req.body.completed;
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const stats = await getTaskStats();
    return res.status(200).json({ task, stats });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/tasks/:id/toggle
 * Toggle completion state of a task.
 */
export async function toggleTaskCompletion(req, res, next) {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    existing.completed = !existing.completed;
    await existing.save();

    const stats = await getTaskStats();
    return res.status(200).json({ task: existing, stats });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 * Delete a task by ID.
 */
export async function deleteTask(req, res, next) {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const stats = await getTaskStats();
    return res.status(200).json({
      message: 'Task deleted successfully.',
      id: req.params.id,
      stats,
    });
  } catch (err) {
    return next(err);
  }
}

