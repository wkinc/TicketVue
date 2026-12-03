// create ticket endpoint
import { db } from "../../utils/db";
import { requireUser } from "../../utils/auth";
import { readTicketInput } from "../../utils/tickets";
import { randomBytes } from "node:crypto";
export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const input = readTicketInput(await readBody(event), {
    requireDescription: true,
  });
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    let assignedTo = null;
    if (input.assigned_to) {
      if (user.role === "admin") {
        const [supportUsers] = await connection.execute(
          "SELECT id FROM users WHERE id = ? AND role = ?",
          [input.assigned_to, "support"],
        );
        if (supportUsers.length === 0) {
          throw createError({
            statusCode: 400,
            statusMessage: "Tickets can only be assigned to Support accounts",
          });
        }
        assignedTo = input.assigned_to;
      } else if (
        user.role === "support" &&
        input.assigned_to === String(user.id)
      ) {
        const [supportUsers] = await connection.execute(
          "SELECT id FROM users WHERE id = ? AND role = ?",
          [user.id, "support"],
        );
        if (supportUsers.length === 0) {
          throw createError({
            statusCode: 403,
            statusMessage:
              "A Support account is required to self-assign tickets",
          });
        }
        assignedTo = input.assigned_to;
      } else {
        throw createError({
          statusCode: 403,
          statusMessage: "You cannot assign tickets to this account",
        });
      }
    }
    const temporaryNumber = `TKT-${randomBytes(3).toString("hex").toUpperCase()}`;
    const [result] = await connection.execute(
      `INSERT INTO tickets
        (ticket_number, user_id, title, description, category,
         priority, status, assigned_to, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Open', ?, NOW(), NOW())`,
      [
        temporaryNumber,
        user.id,
        input.title,
        input.description || null,
        input.category || null,
        input.priority,
        assignedTo,
      ],
    );

    // Generate the actual ticket number using the inserted ID.
    const ticketNumber = `TKT-${String(result.insertId).padStart(6, "0")}`;
    await connection.execute(
      `UPDATE tickets
       SET ticket_number = ?
       WHERE id = ?`,
      [ticketNumber, result.insertId],
    );
    await connection.commit();
    return {
      success: true,
      id: String(result.insertId),
      ticket_number: ticketNumber,
    };
  } catch (error) {
    await connection.rollback();
    console.error("Create ticket error:", error);
    throw error;
  } finally {
    connection.release();
  }
});
