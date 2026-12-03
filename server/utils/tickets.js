// ticket input validation helpers
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
export function readTicketInput(body, options = {}) {
  if (!body || typeof body !== 'object') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ticket details are required'
    });
  }
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const assignedTo = typeof body.assigned_to === 'string' ? body.assigned_to.trim() : '';
  const priority = body.priority || 'Medium';
  const status = body.status || 'Open';
  if (!title || title.length > 255) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ticket title is required and must be 255 characters or fewer'
    });
  }
  if (options.requireDescription && !description) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ticket description is required'
    });
  }
  if (category.length > 100 || assignedTo.length > 255) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Category or assignee is too long'
    });
  }
  if (!priorities.includes(priority)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid ticket priority'
    });
  }
  if (!statuses.includes(status)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid ticket status'
    });
  }
  return {
    title,
    description,
    category,
    priority,
    status,
    assigned_to: assignedTo || null
  };
}
export function readTicketId(id) {
  if (!/^[1-9]\d*$/.test(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid ticket ID'
    });
  }
  return id;
}
