import { Router } from 'express';
import { body, query } from 'express-validator';
import multer from 'multer';
import * as dmsController from './dmsController';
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

// All routes require authentication and DMS access
router.use(authenticateToken);
router.use(
  requireRoles(UserRole.SUPER_ADMIN, UserRole.DMS_ADMIN, UserRole.DMS_USER)
);

// Files
router.get(
  '/files',
  validate([
    query('folder_id').optional().isInt(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  auditLog('DMS', AuditAction.READ, 'FILE'),
  dmsController.listFiles
);

router.post(
  '/files/upload',
  upload.single('file'),
  auditLog('DMS', AuditAction.UPLOAD, 'FILE'),
  dmsController.uploadFile
);

router.get(
  '/files/:id/download',
  auditLog('DMS', AuditAction.DOWNLOAD, 'FILE'),
  dmsController.downloadFile
);

router.delete(
  '/files/:id',
  auditLog('DMS', AuditAction.DELETE, 'FILE'),
  dmsController.deleteFile
);

router.post(
  '/files/:id/restore',
  auditLog('DMS', AuditAction.UPDATE, 'FILE'),
  dmsController.restoreFile
);

router.delete(
  '/files/:id/permanent',
  auditLog('DMS', AuditAction.DELETE, 'FILE'),
  dmsController.permanentDeleteFile
);

// Folders
router.get(
  '/folders',
  validate([query('parent_folder_id').optional().isInt()]),
  dmsController.listFolders
);

router.post(
  '/folders',
  validate([
    body('name').notEmpty().withMessage('Folder name is required'),
    body('parent_folder_id').optional().isInt(),
  ]),
  auditLog('DMS', AuditAction.CREATE, 'FOLDER'),
  dmsController.createFolder
);

router.delete(
  '/folders/:id',
  auditLog('DMS', AuditAction.DELETE, 'FOLDER'),
  dmsController.deleteFolder
);

// Shares
router.get('/shares', dmsController.listShares);

router.post(
  '/shares',
  validate([
    body('file_id').isInt().withMessage('File ID is required'),
    body('shared_with').isInt().withMessage('User ID is required'),
    body('permission').isIn(['VIEW', 'EDIT']),
  ]),
  auditLog('DMS', AuditAction.SHARE, 'FILE'),
  dmsController.createShare
);

router.delete(
  '/shares/:id',
  auditLog('DMS', AuditAction.DELETE, 'SHARE'),
  dmsController.deleteShare
);

// Trash
router.get('/trash', dmsController.listTrash);

export default router;
