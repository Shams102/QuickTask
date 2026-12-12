import mongoose from 'mongoose';

export const PRIORITIES = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [120, 'Task title must be at most 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description must be at most 1000 characters'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
      lowercase: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ completed: 1, createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;

