import { Router } from 'express';
import { body, query } from 'express-validator';
import multer from 'multer';
import * as qpController from './qpController';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validate } from '../../middleware/validation';
import { UserRole } from '../../types';
import { auditLog } from '../../middleware/auditLog';
import { AuditAction } from '../../types';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'temp/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

// All routes require authentication
router.use(authenticateToken);

// Submissions - Lecturer
router.get(
  '/submissions',
  requireRoles(
    UserRole.LECTURER,
    UserRole.COORDINATOR,
    UserRole.DEPUTY_DEAN,
    UserRole.QP_ADMIN,
    UserRole.SUPER_ADMIN
  ),
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  qpController.listSubmissions
);

router.get(
  '/submissions/:id',
  requireRoles(
    UserRole.LECTURER,
    UserRole.COORDINATOR,
    UserRole.DEPUTY_DEAN,
    UserRole.QP_ADMIN,
    UserRole.SUPER_ADMIN
  ),
  qpController.getSubmission
);

router.post(
  '/submissions',
  requireRoles(UserRole.LECTURER, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  upload.single('file'),
  validate([
    body('course_code').notEmpty().withMessage('Course code is required'),
    body('course_name').notEmpty().withMessage('Course name is required'),
    body('semester').notEmpty().withMessage('Semester is required'),
    body('academic_year').notEmpty().withMessage('Academic year is required'),
  ]),
  auditLog('QP', AuditAction.CREATE, 'SUBMISSION'),
  qpController.createSubmission
);

router.post(
  '/submissions/:id/submit',
  requireRoles(UserRole.LECTURER, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  auditLog('QP', AuditAction.UPDATE, 'SUBMISSION'),
  qpController.submitForReview
);

router.get(
  '/submissions/:id/download',
  requireRoles(
    UserRole.LECTURER,
    UserRole.COORDINATOR,
    UserRole.DEPUTY_DEAN,
    UserRole.QP_ADMIN,
    UserRole.SUPER_ADMIN
  ),
  auditLog('QP', AuditAction.DOWNLOAD, 'SUBMISSION'),
  qpController.downloadSubmission
);

// Review - Coordinator
router.get(
  '/review/coordinator',
  requireRoles(UserRole.COORDINATOR, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  qpController.getCoordinatorQueue
);

router.post(
  '/review/coordinator/:id',
  requireRoles(UserRole.COORDINATOR, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    body('action').isIn(['APPROVE', 'REJECT']),
    body('comments').optional(),
  ]),
  auditLog('QP', AuditAction.APPROVE, 'SUBMISSION'),
  qpController.coordinatorReview
);

// Review - Deputy Dean
router.get(
  '/review/dean',
  requireRoles(UserRole.DEPUTY_DEAN, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  qpController.getDeanQueue
);

router.post(
  '/review/dean/:id',
  requireRoles(UserRole.DEPUTY_DEAN, UserRole.QP_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    body('action').isIn(['APPROVE', 'REJECT']),
    body('comments').optional(),
  ]),
  auditLog('QP', AuditAction.APPROVE, 'SUBMISSION'),
  qpController.deanReview
);

// Review History
router.get(
  '/submissions/:id/history',
  requireRoles(
    UserRole.LECTURER,
    UserRole.COORDINATOR,
    UserRole.DEPUTY_DEAN,
    UserRole.QP_ADMIN,
    UserRole.SUPER_ADMIN
  ),
  qpController.getReviewHistory
);

export default router;
