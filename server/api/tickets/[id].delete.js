// delete ticket endpoint
import { db } from "../../utils/db";
import { requireUser } from "../../utils/auth";
import { readTicketId } from "../../utils/tickets";
export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const id = readTicketId(getRouterParam(event, "id") || "");
  if (user.role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Only administrators can delete tickets",
    });
  }
  const [result] = await db.execute("DELETE FROM tickets WHERE id = ?", [id]);
  if (result.affectedRows === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: "Ticket not found",
    });
  }
  return {
    success: true,
  };
});
