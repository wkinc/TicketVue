// authentication and role helpers
export function normalizeRole(role) {
  if (typeof role === "string") {
    const normalizedRole = role.toLowerCase();
    if (
      normalizedRole === "admin" ||
      normalizedRole === "support" ||
      normalizedRole === "user"
    ) {
      return normalizedRole;
    }
  }
  throw createError({
    statusCode: 403,
    statusMessage: "Invalid account role",
  });
}
export async function requireUser(event) {
  const session = await getUserSession(event);
  const user = session.user;
  if (!user || typeof user.email !== "string" || !user.email) {
    throw createError({
      statusCode: 401,
      statusMessage: "Not authenticated",
    });
  }
  return {
    ...user,
    role: normalizeRole(user.role),
  };
}
export async function requireAdmin(event) {
  const user = await requireUser(event);
  if (user.role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Administrator access required",
    });
  }
  return user;
}
