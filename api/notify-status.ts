import type { IncomingMessage, ServerResponse } from 'node:http';

async function readBody(req: IncomingMessage): Promise<string> {
  const existing = (req as IncomingMessage & { body?: unknown }).body;
  if (existing && typeof existing === 'object') return JSON.stringify(existing);
  if (typeof existing === 'string') return existing;

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const webhookUrl =
    process.env.N8N_STATUS_WEBHOOK_URL ||
    process.env.VITE_N8N_STATUS_WEBHOOK_URL;

  if (!webhookUrl) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'N8N_STATUS_WEBHOOK_URL is not set' }));
    return;
  }

  try {
    const rawBody = await readBody(req);
    const n8nRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: rawBody,
    });

    const text = await n8nRes.text();
    res.statusCode = n8nRes.ok ? 200 : n8nRes.status;
    res.end(JSON.stringify({ ok: n8nRes.ok, status: n8nRes.status, detail: text }));
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Failed to reach n8n',
      }),
    );
  }
}
