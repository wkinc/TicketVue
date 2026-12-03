// database connection test endpoint
import { db } from '../utils/db';
export default defineEventHandler(async () => {
  try {
    const [rows] = await db.query('SELECT NOW() AS currentTime');
    return {
      success: true,
      message: 'MySQL connected successfully!',
      result: rows
    };
  } catch (error) {
    console.error('Database connection failed:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Unable to connect to MySQL'
    });
  }
});
