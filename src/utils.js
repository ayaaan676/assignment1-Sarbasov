const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body, 'utf8'),
    ...extraHeaders,
  });
  res.end(body);
}

export function sendNoContent(res, extraHeaders = {}) {
  res.writeHead(204, extraHeaders);
  res.end();
}

export function sendError(res, statusCode, message, details) {
  const error = { status: statusCode, message };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  sendJson(res, statusCode, { error });
}

export function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const fail = (code, message) => {
      if (settled) return;
      settled = true;
      const err = new Error(message);
      err.statusCode = code;
      reject(err);
    };

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        fail(400, 'Request body is too large');
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;

      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        const err = new Error('Request body must be a JSON object');
        err.statusCode = 400;
        reject(err);
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const err = new Error('Invalid JSON in request body');
        err.statusCode = 400;
        reject(err);
        return;
      }

      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        const err = new Error('Request body must be a JSON object');
        err.statusCode = 400;
        reject(err);
        return;
      }

      resolve(parsed);
    });

    req.on('error', () => {
      fail(400, 'Failed to read request body');
    });
  });
}

export function nowIso() {
  return new Date().toISOString();
}