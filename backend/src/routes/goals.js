import express from 'express';
import { body, validationResult } from 'express-validator';
import Goal from '../models/Goal.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all goals for user
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let query = { user: req.user._id };
    
    if (status) {
      query.status = status;
    }

    const goals = await Goal.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: goals });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching goals' });
  }
});

// Create new goal
router.post('/', [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
  body('targetAmount').isFloat({ min: 0.01 }).withMessage('Target amount must be greater than 0'),
  body('currentAmount').optional().isFloat({ min: 0 }).withMessage('Current amount cannot be negative'),
  body('targetDate').isISO8601().withMessage('Valid target date required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description must be 500 characters or less'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, targetAmount, currentAmount, targetDate, description, priority } = req.body;

    const goal = new Goal({
      name,
      targetAmount,
      currentAmount: currentAmount || 0,
      targetDate: new Date(targetDate),
      description,
      priority: priority || 'medium',
      user: req.user._id
    });

    await goal.save();
    res.status(201).json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ error: 'Server error creating goal' });
  }
});

// Update goal
router.put('/:id', [
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
  body('targetAmount').optional().isFloat({ min: 0.01 }).withMessage('Target amount must be greater than 0'),
  body('currentAmount').optional().isFloat({ min: 0 }).withMessage('Current amount cannot be negative'),
  body('targetDate').optional().isISO8601().withMessage('Valid target date required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description must be 500 characters or less'),
  body('status').optional().isIn(['active', 'completed', 'paused', 'cancelled']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating goal' });
  }
});

// Delete goal
router.delete('/:id', async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error deleting goal' });
  }
});

// Get goal progress
router.get('/:id/progress', async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const progress = {
      percentage: Math.min((goal.currentAmount / goal.targetAmount) * 100, 100),
      remaining: goal.targetAmount - goal.currentAmount,
      daysRemaining: Math.ceil((goal.targetDate - new Date()) / (1000 * 60 * 60 * 24)),
      isCompleted: goal.currentAmount >= goal.targetAmount,
      isOverdue: new Date() > goal.targetDate && goal.currentAmount < goal.targetAmount
    };

    res.json({ success: true, data: progress });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching goal progress' });
  }
});

export default router;