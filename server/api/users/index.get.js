// list user accounts endpoint
import { db } from "../../utils/db";
import { normalizeRole, requireAdmin } from "../../utils/auth";
export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const [rows] = await db.execute(
    "SELECT id, name, email, role FROM users ORDER BY name, id",
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: normalizeRole(row.role),
  }));
});
