const MIN_YEAR = 1450;

export function getCurrentYear() {
  return new Date().getUTCFullYear();
}

export function validateBookPayload(body, mode = 'create') {
  const errors = [];
  const isPartial = mode === 'patch';
  const maxYear = getCurrentYear();

  const hasTitle = Object.prototype.hasOwnProperty.call(body, 'title');
  const hasAuthor = Object.prototype.hasOwnProperty.call(body, 'author');
  const hasYear = Object.prototype.hasOwnProperty.call(body, 'year');
  const hasIsRead = Object.prototype.hasOwnProperty.call(body, 'isRead');

  if (!isPartial || hasTitle) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('title is required and must be a non-empty string');
    }
  }

  if (!isPartial || hasAuthor) {
    if (typeof body.author !== 'string' || body.author.trim().length === 0) {
      errors.push('author is required and must be a non-empty string');
    }
  }

  if (!isPartial || hasYear) {
    if (
      typeof body.year !== 'number' ||
      !Number.isInteger(body.year) ||
      body.year < MIN_YEAR ||
      body.year > maxYear
    ) {
      errors.push(`year must be an integer between ${MIN_YEAR} and ${maxYear}`);
    }
  }

  if (!isPartial || hasIsRead) {
    if (typeof body.isRead !== 'boolean') {
      errors.push('isRead must be a boolean');
    }
  }

  if (isPartial && !hasTitle && !hasAuthor && !hasYear && !hasIsRead) {
    errors.push('at least one valid field (title, author, year, isRead) is required');
  }

  const sanitized = {};
  if (hasTitle && typeof body.title === 'string') {
    sanitized.title = body.title.trim();
  }
  if (hasAuthor && typeof body.author === 'string') {
    sanitized.author = body.author.trim();
  }
  if (hasYear && typeof body.year === 'number') {
    sanitized.year = body.year;
  }
  if (hasIsRead && typeof body.isRead === 'boolean') {
    sanitized.isRead = body.isRead;
  }

  return { errors, sanitized };
}