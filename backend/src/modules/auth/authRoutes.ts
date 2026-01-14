import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from './authController';
import { authenticateToken } from '../../middleware/auth';
import { validate } from '../../middleware/validation';

const router = Router();

// Login
router.post(
  '/login',
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  authController.login
);

// Logout
router.post('/logout', authController.logout);

// Refresh token
router.post(
  '/refresh',
  validate([
    body('refreshToken').notEmpty().withMessage('Refresh token is required'),
  ]),
  authController.refresh
);

// Get current user (protected)
router.get('/me', authenticateToken, authController.getCurrentUser);

// Change password (protected)
router.put(
  '/change-password',
  authenticateToken,
  validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ]),
  authController.changePassword
);

// Update profile (protected)
router.put(
  '/profile',
  authenticateToken,
  validate([
    body('full_name').optional().notEmpty().withMessage('Full name cannot be empty'),
    body('department_id').optional().isInt().withMessage('Invalid department ID'),
  ]),
  authController.updateProfile
);

export default router;
