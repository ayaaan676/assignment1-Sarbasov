import http from 'node:http';
import { routeRequest } from './router.js';
import { sendError } from './utils.js';

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const startedAt = process.hrtime.bigint();
  const method = req.method || 'UNKNOWN';
  const pathOnly = (req.url || '/').split('?')[0];

  res.on('finish', () => {
    const elapsedMs = (Number(process.hrtime.bigint() - startedAt) / 1e6).toFixed(1);
    const stamp = new Date().toISOString();
    console.log(`[${stamp}] ${method} ${pathOnly} ${res.statusCode} ${elapsedMs}ms`);
  });

  try {
    await routeRequest(req, res);
  } catch (err) {
    if (err && typeof err.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 500) {
      if (!res.headersSent) {
        sendError(res, err.statusCode, err.message);
      }
      return;
    }

    console.error('Unhandled server error:', err);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Books API server is running on http://localhost:${PORT}`);
});