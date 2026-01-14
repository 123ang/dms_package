import { Router } from 'express';
import { body, query } from 'express-validator';
import multer from 'multer';
import * as isoController from './isoController';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validate } from '../../middleware/validation';
import { UserRole, DocumentStatus } from '../../types';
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

// All routes require authentication and ISO access
router.use(authenticateToken);
router.use(
  requireRoles(UserRole.SUPER_ADMIN, UserRole.ISO_ADMIN, UserRole.ISO_USER)
);

// Document Sets
router.get('/document-sets', isoController.listDocumentSets);

router.get('/document-sets/:id', isoController.getDocumentSet);

router.post(
  '/document-sets',
  requireRoles(UserRole.ISO_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('code').notEmpty().withMessage('Code is required'),
    body('description').optional(),
  ]),
  auditLog('ISO', AuditAction.CREATE, 'DOCUMENT_SET'),
  isoController.createDocumentSet
);

router.put(
  '/document-sets/:id',
  validate([
    body('name').optional().notEmpty(),
    body('code').optional().notEmpty(),
    body('description').optional(),
  ]),
  auditLog('ISO', AuditAction.UPDATE, 'DOCUMENT_SET'),
  isoController.updateDocumentSet
);

// Documents
router.get(
  '/documents',
  validate([
    query('document_set_id').optional().isInt(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  isoController.listDocuments
);

router.get('/documents/:id', isoController.getDocument);

router.post(
  '/documents',
  validate([
    body('document_set_id').isInt().withMessage('Document set ID is required'),
    body('title').notEmpty().withMessage('Title is required'),
    body('document_number').notEmpty().withMessage('Document number is required'),
  ]),
  auditLog('ISO', AuditAction.CREATE, 'DOCUMENT'),
  isoController.createDocument
);

router.put(
  '/documents/:id',
  validate([
    body('title').optional().notEmpty(),
    body('document_number').optional().notEmpty(),
    body('status').optional().isIn(Object.values(DocumentStatus)),
  ]),
  auditLog('ISO', AuditAction.UPDATE, 'DOCUMENT'),
  isoController.updateDocument
);

// Document Versions
router.post(
  '/documents/:id/versions',
  upload.single('file'),
  validate([body('change_description').optional()]),
  auditLog('ISO', AuditAction.UPLOAD, 'DOCUMENT_VERSION'),
  isoController.uploadVersion
);

router.get('/documents/:id/versions', isoController.listVersions);

router.get(
  '/documents/:id/versions/:versionId/download',
  auditLog('ISO', AuditAction.DOWNLOAD, 'DOCUMENT_VERSION'),
  isoController.downloadVersion
);

// Access Control
router.get(
  '/document-sets/:id/access',
  requireRoles(UserRole.ISO_ADMIN, UserRole.SUPER_ADMIN),
  isoController.listAccessControl
);

router.post(
  '/document-sets/:id/access',
  requireRoles(UserRole.ISO_ADMIN, UserRole.SUPER_ADMIN),
  validate([
    body('user_id').isInt().withMessage('User ID is required'),
    body('permission').isIn(['VIEW', 'EDIT', 'ADMIN']),
  ]),
  auditLog('ISO', AuditAction.CREATE, 'ACCESS_CONTROL'),
  isoController.grantAccess
);

router.delete(
  '/access-control/:id',
  requireRoles(UserRole.ISO_ADMIN, UserRole.SUPER_ADMIN),
  auditLog('ISO', AuditAction.DELETE, 'ACCESS_CONTROL'),
  isoController.revokeAccess
);

export default router;
