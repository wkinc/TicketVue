// create user account endpoint
import { db } from '../../utils/db';
import { normalizeRole, requireAdmin } from '../../utils/auth';
import bcrypt from 'bcryptjs';
export default defineEventHandler(async event => {
  await requireAdmin(event);
  const body = await readBody(event);
  if (!body || typeof body !== 'object') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Account details are required'
    });
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!name || !email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Name, email, and password are required'
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid email address'
    });
  }
  if (password.length < 8) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Password must be at least 8 characters'
    });
  }
  const role = normalizeRole(body.role ?? 'user');
  const hashedPassword = await bcrypt.hash(password, 12);
  try {
    const [result] = await db.execute('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, role]);
    const [rows] = await db.execute('SELECT id, name, email, role FROM users WHERE id = ?', [result.insertId]);
    const user = rows[0];
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role)
    };
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Email is already registered'
      });
    }
    throw error;
  }
});
