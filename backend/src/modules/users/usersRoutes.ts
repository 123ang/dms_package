import { Router } from 'express';
import { body, query } from 'express-validator';
import * as usersController from './usersController';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validate } from '../../middleware/validation';
import { UserRole, UserStatus } from '../../types';

const router = Router();

// All routes require authentication and SUPER_ADMIN role
router.use(authenticateToken);
router.use(requireRoles(UserRole.SUPER_ADMIN));

// List users
router.get(
  '/',
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  usersController.listUsers
);

// Get departments
router.get('/departments', usersController.getDepartments);

// Get single user
router.get('/:id', usersController.getUser);

// Create user
router.post(
  '/',
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
    body('name').notEmpty().withMessage('Full name is required'),
    body('department_id').optional().isInt(),
    body('roles').isArray().withMessage('Roles must be an array'),
    body('status').optional().isIn(Object.values(UserStatus)),
  ]),
  usersController.createUser
);

// Update user
router.put(
  '/:id',
  validate([
    body('email').optional().isEmail(),
    body('name').optional().notEmpty(),
    body('department_id').optional().isInt(),
    body('status').optional().isIn(Object.values(UserStatus)),
  ]),
  usersController.updateUser
);

// Update user roles
router.put(
  '/:id/roles',
  validate([body('roles').isArray().withMessage('Roles must be an array')]),
  usersController.updateUserRoles
);

// Delete user
router.delete('/:id', usersController.deleteUser);

export default router;
