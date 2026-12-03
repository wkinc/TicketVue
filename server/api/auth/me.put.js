// update current user profile endpoint
import { db } from "../../utils/db";
import { normalizeRole, requireUser } from "../../utils/auth";
import bcrypt from "bcryptjs";
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event);
  const body = await readBody(event);
  if (!body || typeof body !== "object") {
    throw createError({
      statusCode: 400,
      statusMessage: "Profile details are required",
    });
  }
  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : currentUser.email;
  const newPassword =
    typeof body.newPassword === "string" ? body.newPassword : "";
  const emailChanged = email !== currentUser.email;
  const passwordChanged = newPassword.length > 0;
  if (!currentPassword) {
    throw createError({
      statusCode: 400,
      statusMessage: "Enter your current password to save profile changes",
    });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid email address",
    });
  }
  if (!emailChanged && !passwordChanged) {
    throw createError({
      statusCode: 400,
      statusMessage: "Change your email or enter a new password",
    });
  }
  if (passwordChanged && newPassword.length < 8) {
    throw createError({
      statusCode: 400,
      statusMessage: "Password must be at least 8 characters",
    });
  }
  const [rows] = await db.execute("SELECT password FROM users WHERE id = ?", [
    currentUser.id,
  ]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password))) {
    throw createError({
      statusCode: 401,
      statusMessage: "Current password is incorrect",
    });
  }
  const values = [];
  const updates = [];
  if (emailChanged) {
    updates.push("email = ?");
    values.push(email);
  }
  if (passwordChanged) {
    updates.push("password = ?");
    values.push(await bcrypt.hash(newPassword, 12));
  }
  values.push(currentUser.id);
  try {
    await db.execute(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values,
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      throw createError({
        statusCode: 409,
        statusMessage: "Email is already registered",
      });
    }
    throw error;
  }
  const user = {
    ...currentUser,
    email,
    role: normalizeRole(currentUser.role),
  };
  await setUserSession(event, {
    user,
  });
  return {
    success: true,
    user,
  };
});
