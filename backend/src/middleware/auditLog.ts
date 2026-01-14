import { Response, NextFunction } from 'express';
import { AuthRequest, AuditAction } from '../types';
import pool from '../config/database';

export const auditLog = (
  module: 'PORTAL' | 'DMS' | 'QP' | 'ISO',
  action: AuditAction,
  entityType: string
) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        const entityId = req.params.id || null; // Keep as string/UUID, don't parse to int
        const details = {
          method: req.method,
          path: req.path,
          body: req.body,
          query: req.query,
        };

        await pool.query(
          `INSERT INTO audit_logs 
           (user_id, module, action, entity_type, entity_id, details, ip_address, user_agent) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            req.user.userId,
            module,
            action,
            entityType,
            entityId,
            JSON.stringify(details),
            req.ip,
            req.headers['user-agent'],
          ]
        );
      }
    } catch (error) {
      console.error('Audit log error:', error);
    }

    next();
  };
};
