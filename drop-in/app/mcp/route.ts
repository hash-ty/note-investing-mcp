import { createHash, timingSafeEqual } from 'node:crypto';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { content } from '../../lib/mcp/content';
import { createServer } from '../../lib/mcp/server';

const handler = createMcpHandler(() => createServer(content));
const sha256 = (value: string) => createHash('sha256').update(value).digest();

/** Set MCP_TOKEN to require "Authorization: Bearer <token>". Leave it unset to make the endpoint public. */
function allowed(request: Request) {
  const token = process.env.MCP_TOKEN;
  if (!token) return true;
  return timingSafeEqual(sha256(request.headers.get('authorization') ?? ''), sha256(`Bearer ${token}`));
}

export async function POST(request: Request) {
  if (!allowed(request)) {
    return new Response('Unauthorized', { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } });
  }
  return handler.fetch(request);
}
