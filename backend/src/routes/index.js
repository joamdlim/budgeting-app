import express from 'express';
// import authRoutes from './auth.js';  // Comment out auth routes
// import transactionRoutes from './transactions.js';  // Comment out transaction routes
import transactionSimpleRoutes from './transactions-simple.js';
// import categoryRoutes from './categories.js';  // Comment out category routes
// import goalRoutes from './goals.js';  // Comment out goal routes

const router = express.Router();

// Simple routes without authentication
router.use('/transactions-simple', transactionSimpleRoutes);

// Original routes with authentication (commented out for now)
// router.use('/auth', authRoutes);
// router.use('/transactions', transactionRoutes);
// router.use('/categories', categoryRoutes);
// router.use('/goals', goalRoutes);

export default router;