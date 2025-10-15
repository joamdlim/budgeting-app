import express from 'express';
import { body, validationResult } from 'express-validator';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';

const router = express.Router();

// Get all transactions (no authentication)
router.get('/', async (req, res) => {
  try {
    const { type, category, startDate, endDate, limit = 50, page = 1 } = req.query;
    
    let query = {};
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('category', 'name type color icon')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching transactions' });
  }
});

// Create new transaction (no authentication)
// backend/src/routes/transactions-simple.js
// ...top unchanged...

// Create new transaction (no authentication)
router.post('/', [
  body('description').trim().isLength({ min: 1, max: 200 }).withMessage('Description must be 1-200 characters'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  // allow savings
  body('type').isIn(['income', 'expense', 'savings']).withMessage('Type must be income, expense, or savings'),
  body('date').optional().isISO8601().withMessage('Valid date required'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be 500 characters or less')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { description, amount, type, date, tags, notes } = req.body;

    // Only attach a category for expenses.
    let categoryId = null;
    if (type === 'expense') {
      try {
        let defaultCategory = await Category.findOne({ name: 'General' });
        if (!defaultCategory) {
          defaultCategory = new Category({
            name: 'General',
            type: 'expense',
            // use red for expense default
            color: '#e74c3c',
          });
          await defaultCategory.save();
        } else if (defaultCategory.type !== 'expense' || defaultCategory.color !== '#e74c3c') {
          // normalize if previously created with wrong color/type
          defaultCategory.type = 'expense';
          defaultCategory.color = '#e74c3c';
          await defaultCategory.save();
        }
        categoryId = defaultCategory._id;
      } catch (e) {
        console.error('Category error:', e);
        categoryId = null;
      }
    }

    const transaction = new Transaction({
      description,
      amount,
      type,                         // now supports 'savings'
      category: categoryId,         // null for income/savings
      date: date ? new Date(date) : new Date(),
      tags: tags || [],
      notes,
      user: null
    });

    await transaction.save();
    await transaction.populate('category', 'name type color icon');

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    console.error('Server error creating transaction:', error);
    res.status(500).json({ error: 'Server error creating transaction' });
  }
});

// Update transaction
router.put('/:id', [
  body('description').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Description must be 1-200 characters'),
  body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').optional().isISO8601().withMessage('Valid date required'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be 500 characters or less')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name type color icon');

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating transaction' });
  }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error deleting transaction' });
  }
});

// Get transaction summary
router.get('/', async (req, res) => {
  try {
    const { type, category, startDate, endDate, limit = 50, page = 1 } = req.query;
    
    let query = {};
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('category', 'name type color icon') // This line was already correct
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching transactions' });
  }
});

export default router;