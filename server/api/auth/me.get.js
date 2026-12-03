// current user profile endpoint
import { db } from "../../utils/db";
import { normalizeRole } from "../../utils/auth";
export default defineEventHandler(async (event) => {
  const session = await getUserSession(event);
  if (!session.user || !session.user.id) {
    throw createError({
      statusCode: 401,
      statusMessage: "Not authenticated",
    });
  }
  const [rows] = await db.execute(
    "SELECT id, name, email, role FROM users WHERE id = ?",
    [session.user.id],
  );
  const currentUser = rows[0];
  if (!currentUser) {
    await clearUserSession(event);
    throw createError({
      statusCode: 401,
      statusMessage: "Not authenticated",
    });
  }
  const user = {
    id: currentUser.id,
    name: currentUser.name,
    email: currentUser.email,
    role: normalizeRole(currentUser.role),
  };
  await setUserSession(event, {
    user,
  });
  return {
    user,
  };
});
