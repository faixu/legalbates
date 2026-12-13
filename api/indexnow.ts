/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Vercel Serverless Function for POST /api/indexnow secured by INDEXNOW_ADMIN_SECRET.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { submitToIndexNow, verifyIndexNowAdminAuth } from '../src/utils/indexNow';

const MAX_BODY_BYTES = 1024 * 1024; // 1MB cap for manual URL submission lists

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {};
  }
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { detail: 'Method Not Allowed. Use POST /api/indexnow.' });
    return;
  }

  const auth = verifyIndexNowAdminAuth(req.headers.authorization);
  if (!auth.configured) {
    sendJson(res, 503, { detail: 'INDEXNOW_ADMIN_SECRET is not configured on the server.' });
    return;
  }

  if (!auth.authorized) {
    sendJson(res, 401, { detail: 'Unauthorized IndexNow submission request.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const candidateUrls = Array.isArray(body.urls)
      ? body.urls.filter((u): u is string => typeof u === 'string')
      : undefined;

    const result = await submitToIndexNow(candidateUrls);
    sendJson(res, result.ok ? 200 : result.status || 502, result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid IndexNow request payload.';
    sendJson(res, 400, { detail: msg });
  }
}
