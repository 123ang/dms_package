import pool from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { hashPassword, comparePassword } from '../../utils/password';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../../utils/jwt';
import { UserRole } from '../../types';

export const login = async (
  email: string,
  password: string,
  metadata: { ip?: string; userAgent?: string }
) => {
  // Find user
  const userResult = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );

  if (userResult.rows.length === 0) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = userResult.rows[0];

  // Check status (database uses is_active boolean)
  if (!user.is_active) {
    throw new AppError('Account is not active', 403);
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Get user roles
  const rolesResult = await pool.query(
    'SELECT role FROM user_roles WHERE user_id = $1',
    [user.id]
  );
  const roles = rolesResult.rows.map((r: { role: string }) => r.role as UserRole);

  // Generate tokens
  const accessToken = generateAccessToken(user.id, user.email, roles);
  const refreshToken = generateRefreshToken(user.id, user.email, roles);

  // Store refresh token
  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at) 
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, refreshToken]
  );

  // Update last login (database uses last_login_at)
  await pool.query(
    'UPDATE users SET last_login_at = NOW() WHERE id = $1',
    [user.id]
  );

  // Audit log
  await pool.query(
    `INSERT INTO audit_logs (user_id, module, action, entity_type, ip_address, user_agent) 
     VALUES ($1, 'PORTAL', 'LOGIN', 'USER', $2, $3)`,
    [user.id, metadata.ip, metadata.userAgent]
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      full_name: user.name, // Database uses 'name', not 'full_name'
      department_id: user.department_id,
      roles,
    },
    accessToken,
    refreshToken,
  };
};

export const logout = async (refreshToken: string, userId?: string) => {
  if (refreshToken) {
    await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [
      refreshToken,
    ]);
  }

  if (userId) {
    await pool.query(
      `INSERT INTO audit_logs (user_id, module, action, entity_type) 
       VALUES ($1, 'PORTAL', 'LOGOUT', 'USER')`,
      [userId]
    );
  }
};

export const refreshTokens = async (refreshToken: string) => {
  if (!refreshToken) {
    throw new AppError('Refresh token required', 401);
  }

  // Verify token
  let decoded;
  try {
    decoded = verifyToken(refreshToken);
  } catch (error) {
    throw new AppError('Invalid refresh token', 403);
  }

  // Check if token exists in database
  const tokenResult = await pool.query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND user_id = $2 AND expires_at > NOW()',
    [refreshToken, decoded.userId]
  );

  if (tokenResult.rows.length === 0) {
    throw new AppError('Refresh token expired or invalid', 403);
  }

  // Get user roles
  const rolesResult = await pool.query(
    'SELECT role FROM user_roles WHERE user_id = $1',
    [decoded.userId]
  );
  const roles = rolesResult.rows.map((r) => r.role as UserRole);

  // Generate new tokens
  const newAccessToken = generateAccessToken(
    decoded.userId,
    decoded.email,
    roles
  );
  const newRefreshToken = generateRefreshToken(
    decoded.userId,
    decoded.email,
    roles
  );

  // Delete old refresh token and insert new one
  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [
    refreshToken,
  ]);
  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at) 
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [decoded.userId, newRefreshToken]
  );

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const getUserById = async (userId: string) => {
  const userResult = await pool.query(
    `SELECT u.id, u.email, u.name, u.department_id, u.is_active, u.created_at, u.last_login_at,
            d.name as department_name, d.code as department_code
     FROM users u
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE u.id = $1`,
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  const user = userResult.rows[0];

  // Get roles
  const rolesResult = await pool.query(
    'SELECT role FROM user_roles WHERE user_id = $1 AND is_active = TRUE',
    [userId]
  );
  const roles = rolesResult.rows.map((r: { role: string }) => r.role);

  return {
    id: user.id,
    email: user.email,
    full_name: user.name, // Map 'name' to 'full_name' for frontend
    department_id: user.department_id,
    department_name: user.department_name,
    status: user.is_active ? 'ACTIVE' : 'INACTIVE', // Map boolean to status enum
    last_login: user.last_login_at, // Map last_login_at to last_login
    created_at: user.created_at,
    roles,
  };
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
) => {
  // Get current password hash
  const userResult = await pool.query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isValid = await comparePassword(
    currentPassword,
    userResult.rows[0].password_hash
  );
  if (!isValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Hash new password
  const newPasswordHash = await hashPassword(newPassword);

  // Update password
  await pool.query(
    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
    [newPasswordHash, userId]
  );
};

export const updateProfile = async (
  userId: string,
  data: { full_name?: string; department_id?: string }
) => {
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.full_name !== undefined) {
    updates.push(`name = $${paramCount++}`); // Database uses 'name', not 'full_name'
    values.push(data.full_name);
  }

  if (data.department_id !== undefined) {
    updates.push(`department_id = $${paramCount++}`);
    values.push(data.department_id);
  }

  if (updates.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  updates.push(`updated_at = NOW()`);
  values.push(userId);

  const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

  const result = await pool.query(query, values);
  return result.rows[0];
};
