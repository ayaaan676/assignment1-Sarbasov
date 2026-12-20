import crypto from 'node:crypto';
import { readAll, writeAll } from './storage.js';
import { nowIso, parseJsonBody, sendError, sendJson, sendNoContent } from './utils.js';
import { validateBookPayload } from './validate.js';

const COLLECTION_PATH = '/api/books';

export function getInfo(req, res) {
  sendJson(res, 200, {
    name: 'Sarbasov Ayan',
    group: 'SE2538',
    variant: 1,
    resource: 'books',
    endpoints: [
      'GET /',
      'GET /api/books',
      'GET /api/books/:id',
      'POST /api/books',
      'PUT /api/books/:id',
      'PATCH /api/books/:id',
      'DELETE /api/books/:id',
    ],
  });
}

export async function listBooks(req, res, url) {
  const books = await readAll();
  const authorFilter = url.searchParams.get('author');

  if (authorFilter !== null) {
    const target = authorFilter.trim().toLowerCase();
    const filtered = books.filter(
      (book) => typeof book.author === 'string' && book.author.trim().toLowerCase() === target
    );
    sendJson(res, 200, { count: filtered.length, data: filtered });
    return;
  }

  sendJson(res, 200, { count: books.length, data: books });
}

export async function getBookById(req, res, id) {
  const books = await readAll();
  const book = books.find((item) => item.id === id);

  if (!book) {
    sendError(res, 404, 'Book not found');
    return;
  }

  sendJson(res, 200, { data: book });
}

export async function createBook(req, res) {
  const body = await parseJsonBody(req);
  const { errors, sanitized } = validateBookPayload(body, 'create');

  if (errors.length > 0) {
    sendError(res, 400, 'Validation failed', errors);
    return;
  }

  const timestamp = nowIso();
  const newBook = {
    id: crypto.randomUUID(),
    title: sanitized.title,
    author: sanitized.author,
    year: sanitized.year,
    isRead: sanitized.isRead,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const books = await readAll();
  books.push(newBook);
  await writeAll(books);

  sendJson(
    res,
    201,
    { data: newBook },
    { Location: `${COLLECTION_PATH}/${newBook.id}` }
  );
}

export async function replaceBook(req, res, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  if (index === -1) {
    sendError(res, 404, 'Book not found');
    return;
  }

  const body = await parseJsonBody(req);
  const { errors, sanitized } = validateBookPayload(body, 'put');

  if (errors.length > 0) {
    sendError(res, 400, 'Validation failed', errors);
    return;
  }

  const existing = books[index];
  const updatedBook = {
    id: existing.id,
    title: sanitized.title,
    author: sanitized.author,
    year: sanitized.year,
    isRead: sanitized.isRead,
    createdAt: existing.createdAt,
    updatedAt: nowIso(),
  };

  books[index] = updatedBook;
  await writeAll(books);

  sendJson(res, 200, { data: updatedBook });
}

export async function patchBook(req, res, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  if (index === -1) {
    sendError(res, 404, 'Book not found');
    return;
  }

  const body = await parseJsonBody(req);
  const { errors, sanitized } = validateBookPayload(body, 'patch');

  if (errors.length > 0) {
    sendError(res, 400, 'Validation failed', errors);
    return;
  }

  const existing = books[index];
  const updatedBook = {
    ...existing,
    ...sanitized,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: nowIso(),
  };

  books[index] = updatedBook;
  await writeAll(books);

  sendJson(res, 200, { data: updatedBook });
}

export async function deleteBook(req, res, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  if (index === -1) {
    sendError(res, 404, 'Book not found');
    return;
  }

  books.splice(index, 1);
  await writeAll(books);

  sendNoContent(res);
}