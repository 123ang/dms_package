import { Response } from 'express';
import { AuthRequest } from '../../types';
import * as qpService from './qpService';
import { asyncHandler } from '../../middleware/errorHandler';

// Submissions
export const listSubmissions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const { status, page = 1, limit = 20 } = req.query;

    const result = await qpService.listSubmissions(userId, roles, {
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

export const getSubmission = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const submissionId = parseInt(req.params.id);

    const submission = await qpService.getSubmission(
      submissionId,
      userId,
      roles
    );

    res.json({
      success: true,
      data: submission,
    });
  }
);

export const createSubmission = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const file = req.file;
    const { course_id, session_id, department_id, study_type } = req.body;

    if (!file) {
      res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
      return;
    }

    const submission = await qpService.createSubmission(userId, file, {
      courseId: course_id,
      sessionId: session_id,
      departmentId: department_id,
      studyType: study_type,
    });

    res.status(201).json({
      success: true,
      data: submission,
      message: 'Submission created successfully',
    });
  }
);

export const submitForReview = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const submissionId = parseInt(req.params.id);

    await qpService.submitForReview(submissionId, userId);

    res.json({
      success: true,
      message: 'Submission sent for review',
    });
  }
);

export const downloadSubmission = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const roles = req.user!.roles;
    const submissionId = parseInt(req.params.id);

    const fileData = await qpService.getSubmissionFile(
      submissionId,
      userId,
      roles
    );

    res.download(fileData.file_path, fileData.original_filename);
  }
);

// Reviews - Coordinator
export const getCoordinatorQueue = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 20 } = req.query;

    const result = await qpService.getCoordinatorQueue({
      page: Number(page),
      limit: Number(limit),
    });

    res.json({
      success: true,
      ...result,
    });
  }
);

export const coordinatorReview = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const submissionId = parseInt(req.params.id);
    const { action, comments } = req.body;

    await qpService.coordinatorReview(submissionId, userId, {
      action,
      comments,
    });

    res.json({
      success: true,
      message: `Submission ${action.toLowerCase()}`,
    });
  }
);

// Reviews - Deputy Dean
export const getDeanQueue = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 20 } = req.query;

    const result = await qpService.getDeanQueue({
      page: Number(page),
      limit: Number(limit),
    });

    res.json({
      success: true,
      ...result,
    });
  }
);

export const deanReview = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const submissionId = parseInt(req.params.id);
    const { action, comments } = req.body;

    await qpService.deanReview(submissionId, userId, { action, comments });

    res.json({
      success: true,
      message: `Submission ${action.toLowerCase()}`,
    });
  }
);

// Review History
export const getReviewHistory = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const submissionId = parseInt(req.params.id);

    const history = await qpService.getReviewHistory(submissionId);

    res.json({
      success: true,
      data: history,
    });
  }
);
