// list tickets endpoint
import { db } from "../../utils/db";
import { requireUser } from "../../utils/auth";
export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const requesterFilter = user.role === "user" ? "WHERE t.user_id = ?" : "";
  const params = user.role === "user" ? [user.id] : [];
  const [tickets] = await db.execute(
    `SELECT t.id, t.ticket_number, t.title, t.description, t.category,
            t.priority, t.status, requester.name AS requester, t.assigned_to,
            COALESCE(assignee.name, t.assigned_to) AS assignee_name,
            t.created_at, t.updated_at
     FROM tickets t
     JOIN users requester ON t.user_id = requester.id
     LEFT JOIN users assignee ON assignee.id = t.assigned_to
     ${requesterFilter}
     ORDER BY t.created_at DESC, t.id DESC`,
    params,
  );
  return tickets;
});
