import { Response } from 'express';
import { AuthRequest } from '../../types';
import * as isoService from './isoService';
import { asyncHandler } from '../../middleware/errorHandler';

// Document Sets
export const listDocumentSets = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;

    const documentSets = await isoService.listDocumentSets(userId, roles);

    res.json({
      success: true,
      data: documentSets,
    });
  }
);

export const getDocumentSet = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const setId = parseInt(req.params.id);

    const documentSet = await isoService.getDocumentSet(setId, userId, roles);

    res.json({
      success: true,
      data: documentSet,
    });
  }
);

export const createDocumentSet = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { name, code, description } = req.body;

    const documentSet = await isoService.createDocumentSet(userId, {
      name,
      code,
      description,
    });

    res.status(201).json({
      success: true,
      data: documentSet,
      message: 'Document set created successfully',
    });
  }
);

export const updateDocumentSet = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const setId = parseInt(req.params.id);
    const { name, code, description } = req.body;

    const documentSet = await isoService.updateDocumentSet(
      setId,
      userId,
      roles,
      { name, code, description }
    );

    res.json({
      success: true,
      data: documentSet,
      message: 'Document set updated successfully',
    });
  }
);

// Documents
export const listDocuments = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const { document_set_id, status, page = 1, limit = 20 } = req.query;

    const result = await isoService.listDocuments(userId, roles, {
      documentSetId: document_set_id ? Number(document_set_id) : undefined,
      status: status as string,
      page: Number(page),
      limit: Number(limit),
    });

    res.json({
      success: true,
      ...result,
    });
  }
);

export const getDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentId = parseInt(req.params.id);

    const document = await isoService.getDocument(documentId, userId, roles);

    res.json({
      success: true,
      data: document,
    });
  }
);

export const createDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const { document_set_id, title, document_number } = req.body;

    const document = await isoService.createDocument(userId, roles, {
      documentSetId: document_set_id,
      title,
      documentNumber: document_number,
    });

    res.status(201).json({
      success: true,
      data: document,
      message: 'Document created successfully',
    });
  }
);

export const updateDocument = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentId = parseInt(req.params.id);
    const { title, document_number, status } = req.body;

    const document = await isoService.updateDocument(
      documentId,
      userId,
      roles,
      { title, documentNumber: document_number, status }
    );

    res.json({
      success: true,
      data: document,
      message: 'Document updated successfully',
    });
  }
);

// Document Versions
export const uploadVersion = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentId = parseInt(req.params.id);
    const file = req.file;
    const { change_description } = req.body;

    if (!file) {
      res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
      return;
    }

    const version = await isoService.uploadVersion(
      documentId,
      userId,
      roles,
      file,
      { changeDescription: change_description }
    );

    res.status(201).json({
      success: true,
      data: version,
      message: 'Document version uploaded successfully',
    });
  }
);

export const listVersions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentId = parseInt(req.params.id);

    const versions = await isoService.listVersions(documentId, userId, roles);

    res.json({
      success: true,
      data: versions,
    });
  }
);

export const downloadVersion = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentId = parseInt(req.params.id);
    const versionId = parseInt(req.params.versionId);

    const fileData = await isoService.getVersionFile(
      documentId,
      versionId,
      userId,
      roles
    );

    res.download(fileData.file_path, fileData.original_filename);
  }
);

// Access Control
export const listAccessControl = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const roles = req.user!.roles;
    const documentSetId = parseInt(req.params.id);

    const accessList = await isoService.listAccessControl(documentSetId, roles);

    res.json({
      success: true,
      data: accessList,
    });
  }
);

export const grantAccess = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const documentSetId = parseInt(req.params.id);
    const { user_id, permission } = req.body;

    const access = await isoService.grantAccess(
      documentSetId,
      userId,
      roles,
      {
        userId: user_id,
        permission,
      }
    );

    res.status(201).json({
      success: true,
      data: access,
      message: 'Access granted successfully',
    });
  }
);

export const revokeAccess = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const roles = req.user!.roles;
    const accessId = parseInt(req.params.id);

    await isoService.revokeAccess(accessId, roles);

    res.json({
      success: true,
      message: 'Access revoked successfully',
    });
  }
);
