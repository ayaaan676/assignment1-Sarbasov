import {
  createBook,
  deleteBook,
  getBookById,
  getInfo,
  listBooks,
  patchBook,
  replaceBook,
} from './handlers.js';
import { sendError } from './utils.js';

function methodNotAllowed(res, allowedMethods) {
  res.setHeader('Allow', allowedMethods.join(', '));
  sendError(res, 405, `Method not allowed. Allowed: ${allowedMethods.join(', ')}`);
}

export async function routeRequest(req, res) {
  const method = (req.method || 'GET').toUpperCase();
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname === '/') {
    if (method === 'GET') {
      getInfo(req, res);
      return;
    }
    methodNotAllowed(res, ['GET']);
    return;
  }

  if (pathname === '/api/books') {
    if (method === 'GET') {
      await listBooks(req, res, url);
      return;
    }
    if (method === 'POST') {
      await createBook(req, res);
      return;
    }
    methodNotAllowed(res, ['GET', 'POST']);
    return;
  }

  const itemMatch = pathname.match(/^\/api\/books\/([^/]+)$/);
  if (itemMatch) {
    const id = decodeURIComponent(itemMatch[1]);
    if (method === 'GET') {
      await getBookById(req, res, id);
      return;
    }
    if (method === 'PUT') {
      await replaceBook(req, res, id);
      return;
    }
    if (method === 'PATCH') {
      await patchBook(req, res, id);
      return;
    }
    if (method === 'DELETE') {
      await deleteBook(req, res, id);
      return;
    }
    methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    return;
  }

  sendError(res, 404, 'Route not found');
}