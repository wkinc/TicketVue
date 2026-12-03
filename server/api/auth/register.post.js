// user registration endpoint
import { db } from "../../utils/db";
import bcrypt from "bcryptjs";
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  if (!name || !email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Please fill in all fields",
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid email address",
    });
  }
  if (password.length < 8) {
    throw createError({
      statusCode: 400,
      statusMessage: "Password must be at least 8 characters",
    });
  }
  const [existing] = await db.execute("SELECT id FROM users WHERE email = ?", [
    email,
  ]);
  if (existing.length > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: "Email is already registered",
    });
  }
  const hashedPassword = await bcrypt.hash(password, 12);
  const [result] = await db.execute(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'user')`,
    [name, email, hashedPassword],
  );
  return {
    success: true,
    message: "Registration successful",
    userId: result.insertId,
  };
});
