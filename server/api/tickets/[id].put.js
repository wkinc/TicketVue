// update ticket endpoint
import { db } from "../../utils/db";
import { requireUser } from "../../utils/auth";
import { readTicketId, readTicketInput } from "../../utils/tickets";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);

  if (user.role === "user") {
    throw createError({
      statusCode: 403,
      statusMessage: "Requesters cannot edit tickets after submission",
    });
  }

  const id = readTicketId(getRouterParam(event, "id") || "");
  const input = readTicketInput(await readBody(event));
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [tickets] = await connection.execute(
      `SELECT id, user_id, title, description, status, ticket_number, assigned_to
       FROM tickets WHERE id = ? FOR UPDATE`,
      [id],
    );
    const ticket = tickets[0];

    if (!ticket) {
      throw createError({
        statusCode: 404,
        statusMessage: "Ticket not found",
      });
    }

    const currentDescription =
      ticket.description == null ? "" : String(ticket.description).trim();
    if (
      user.role === "support" &&
      (input.title !== String(ticket.title) ||
        input.description !== currentDescription)
    ) {
      throw createError({
        statusCode: 403,
        statusMessage:
          "Support accounts cannot change ticket titles or descriptions",
      });
    }

    const currentAssignee =
      ticket.assigned_to == null ? null : String(ticket.assigned_to);
    const requestedAssignee = input.assigned_to;

    if (
      user.role === "admin" &&
      requestedAssignee &&
      requestedAssignee !== currentAssignee
    ) {
      const [supportUsers] = await connection.execute(
        "SELECT id FROM users WHERE id = ? AND role = ?",
        [requestedAssignee, "support"],
      );

      if (supportUsers.length === 0) {
        throw createError({
          statusCode: 400,
          statusMessage: "Tickets can only be assigned to Support accounts",
        });
      }
    } else if (
      user.role === "support" &&
      requestedAssignee !== currentAssignee
    ) {
      const isClaiming =
        currentAssignee === null && requestedAssignee === String(user.id);
      const isReleasing =
        currentAssignee === String(user.id) && requestedAssignee === null;

      if (!isClaiming && !isReleasing) {
        throw createError({
          statusCode: 403,
          statusMessage:
            "You can only assign unassigned tickets to yourself or release your own assignment",
        });
      }
    }

    if (user.role === "support" && requestedAssignee === String(user.id)) {
      const [supportUsers] = await connection.execute(
        "SELECT id FROM users WHERE id = ? AND role = ?",
        [user.id, "support"],
      );

      if (supportUsers.length === 0) {
        throw createError({
          statusCode: 403,
          statusMessage: "A Support account is required to self-assign tickets",
        });
      }
    }

    await connection.execute(
      `UPDATE tickets
       SET title = ?, description = ?, category = ?, priority = ?, status = ?,
           assigned_to = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        user.role === "support" ? ticket.title : input.title,
        user.role === "support"
          ? ticket.description
          : input.description || null,
        input.category || null,
        input.priority,
        input.status,
        requestedAssignee,
        id,
      ],
    );

    await connection.commit();
    return { success: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});
