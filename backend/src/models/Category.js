import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot be more than 50 characters']
  },
  type: {
    type: String,
    required: [true, 'Category type is required'],
    enum: ['income', 'expense'],
    lowercase: true
  },
  color: {
    type: String,
    default: '#3B82F6',
    match: [/^#[0-9A-F]{6}$/i, 'Please enter a valid hex color']
  },
  icon: {
    type: String,
    default: '💰'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false  // Made optional for simple transactions
  }
}, {
  timestamps: true
});

// Ensure unique category names per user (only if user exists)
categorySchema.index({ name: 1, user: 1 }, { unique: true, partialFilterExpression: { user: { $exists: true } } });

export default mongoose.model('Category', categorySchema);