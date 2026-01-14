import pool from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { hashPassword } from '../../utils/password';
import { UserRole, UserStatus } from '../../types';

interface ListUsersParams {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  role?: string;
}

export const listUsers = async (params: ListUsersParams) => {
  const { page, limit, search, status, role } = params;
  const offset = (page - 1) * limit;

  let whereConditions: string[] = [];
  let queryParams: any[] = [];
  let paramCount = 1;

  if (search) {
    whereConditions.push(
      `(u.email ILIKE $${paramCount} OR u.name ILIKE $${paramCount})`
    );
    queryParams.push(`%${search}%`);
    paramCount++;
  }

  if (status) {
    whereConditions.push(`u.is_active = $${paramCount}`);
    queryParams.push(status === 'ACTIVE');
    paramCount++;
  }

  if (role) {
    whereConditions.push(
      `EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = $${paramCount})`
    );
    queryParams.push(role);
    paramCount++;
  }

  const whereClause =
    whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const countQuery = `SELECT COUNT(*) FROM users u ${whereClause}`;
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Get users
  queryParams.push(limit, offset);
  const usersQuery = `
    SELECT u.id, u.email, u.name, u.department_id, u.is_active, 
           u.created_at, u.updated_at, u.last_login_at,
           d.name as department_name, d.code as department_code
    FROM users u
    LEFT JOIN departments d ON u.department_id = d.id
    ${whereClause}
    ORDER BY u.created_at DESC
    LIMIT $${paramCount++} OFFSET $${paramCount++}
  `;

  const usersResult = await pool.query(usersQuery, queryParams);

  // Get roles for each user
  const usersWithRoles = await Promise.all(
    usersResult.rows.map(async (user: any) => {
      const rolesResult = await pool.query(
        'SELECT role FROM user_roles WHERE user_id = $1',
        [user.id]
      );
      return {
        ...user,
        roles: rolesResult.rows.map((r: { role: string }) => r.role),
      };
    })
  );

  return {
    data: usersWithRoles,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getUserById = async (userId: string) => {
  const userResult = await pool.query(
    `SELECT u.id, u.email, u.name, u.department_id, u.is_active, 
            u.created_at, u.updated_at, u.last_login_at,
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
    'SELECT role FROM user_roles WHERE user_id = $1',
    [userId]
  );

  return {
    ...user,
    roles: rolesResult.rows.map((r) => r.role),
  };
};

export const createUser = async (userData: {
  email: string;
  password: string;
  name: string;
  department_id?: number;
  roles: UserRole[];
  status?: UserStatus;
}) => {
  // Check if email exists
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [userData.email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError('Email already exists', 400);
  }

  // Hash password
  const passwordHash = await hashPassword(userData.password);

  // Insert user
  const userResult = await pool.query(
    `INSERT INTO users (email, password_hash, name, department_id, is_active)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, email, name, department_id, is_active, created_at`,
    [
      userData.email,
      passwordHash,
      userData.name,
      userData.department_id || null,
      userData.status || UserStatus.ACTIVE,
    ]
  );

  const user = userResult.rows[0];

  // Insert roles
  if (userData.roles && userData.roles.length > 0) {
    const roleInserts = userData.roles.map((role) =>
      pool.query('INSERT INTO user_roles (user_id, role) VALUES ($1, $2)', [
        user.id,
        role,
      ])
    );
    await Promise.all(roleInserts);
  }

  return {
    ...user,
    roles: userData.roles,
  };
};

export const updateUser = async (
  userId: string,
  userData: {
    email?: string;
    name?: string;
    department_id?: number;
    status?: UserStatus;
  }
) => {
  // Check if user exists
  const existingUser = await pool.query('SELECT id FROM users WHERE id = $1', [
    userId,
  ]);

  if (existingUser.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  // Check if email is being changed and if it's already taken
  if (userData.email) {
    const emailCheck = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [userData.email, userId]
    );

    if (emailCheck.rows.length > 0) {
      throw new AppError('Email already exists', 400);
    }
  }

  // Build update query
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (userData.email !== undefined) {
    updates.push(`email = $${paramCount++}`);
    values.push(userData.email);
  }

  if (userData.name !== undefined) {
    updates.push(`name = $${paramCount++}`);
    values.push(userData.name);
  }

  if (userData.department_id !== undefined) {
    updates.push(`department_id = $${paramCount++}`);
    values.push(userData.department_id);
  }

  if (userData.status !== undefined) {
    updates.push(`status = $${paramCount++}`);
    values.push(userData.status);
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

export const updateUserRoles = async (userId: string, roles: UserRole[]) => {
  // Check if user exists
  const existingUser = await pool.query('SELECT id FROM users WHERE id = $1', [
    userId,
  ]);

  if (existingUser.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  // Delete existing roles
  await pool.query('DELETE FROM user_roles WHERE user_id = $1', [userId]);

  // Insert new roles
  if (roles && roles.length > 0) {
    const roleInserts = roles.map((role) =>
      pool.query('INSERT INTO user_roles (user_id, role) VALUES ($1, $2)', [
        userId,
        role,
      ])
    );
    await Promise.all(roleInserts);
  }
};

export const deleteUser = async (userId: string) => {
  // Check if user exists
  const existingUser = await pool.query('SELECT id FROM users WHERE id = $1', [
    userId,
  ]);

  if (existingUser.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  // Delete user (cascade will handle roles and other related data)
  await pool.query('DELETE FROM users WHERE id = $1', [userId]);
};

export const getDepartments = async () => {
  const result = await pool.query(
    'SELECT id, name, code, created_at FROM departments ORDER BY name'
  );
  return result.rows;
};
