// user login endpoint
import { db } from "../../utils/db";
import { normalizeRole } from "../../utils/auth";
import bcrypt from "bcryptjs";
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  if (!email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Please enter your email and password",
    });
  }
  const [rows] = await db.execute(
    "SELECT id, name, email, password, role FROM users WHERE email = ?",
    [email],
  );
  if (rows.length === 0) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid email or password",
    });
  }
  const user = rows[0];
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid email or password",
    });
  }
  await setUserSession(event, {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
    },
  });
  return {
    success: true,
    message: "Login successful",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
    },
  };
});
