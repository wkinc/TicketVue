// delete user account endpoint
import { db } from '../../utils/db';
import { requireAdmin } from '../../utils/auth';
export default defineEventHandler(async event => {
  const admin = await requireAdmin(event);
  const id = getRouterParam(event, 'id') || '';
  if (!/^[1-9]\d*$/.test(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid user ID'
    });
  }
  if (String(admin.id) === id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'You cannot delete your own account'
    });
  }
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [users] = await connection.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [id]);
    if (users.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'User not found'
      });
    }
    const [references] = await connection.execute('SELECT COUNT(*) AS count FROM tickets WHERE user_id = ? OR assigned_to = ?', [id, id]);
    if (Number(references[0].count) > 0) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Cannot delete an account linked to tickets'
      });
    }
    await connection.execute('DELETE FROM users WHERE id = ?', [id]);
    await connection.commit();
    return {
      success: true
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});
