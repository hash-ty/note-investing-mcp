import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { POST } from '../drop-in/app/mcp/route';
import { content } from '../drop-in/lib/mcp/content';
import { createServer } from '../drop-in/lib/mcp/server';

type Handle = (request: Request) => Promise<Response>;

// Set MCP_URL to run these same checks against a running site.
const url = new URL(process.env.MCP_URL ?? 'http://test.local/mcp');
const route: Handle = async request =>
  request.method === 'POST' ? POST(request) : new Response(null, { status: 405 });

async function connect(handle: Handle = route, live = process.env.MCP_URL) {
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(url,
    live ? {} : { fetch: (input, init) => handle(new Request(input, init)) }));
  return client;
}
const textOf = (r: any) => r.content[0].text as string;

afterEach(() => { delete process.env.MCP_TOKEN; });

test('lists the three tools', async () => {
  const { tools } = await (await connect()).listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['get_article', 'get_state_details', 'search_articles']);
});

test('tool schemas use anyOf for nullable fields, not type arrays', async () => {
  const { tools } = await (await connect()).listTools();
  assert.doesNotMatch(JSON.stringify(tools), /"type":\[/);
  const state: any = tools.find(t => t.name === 'get_state_details')?.outputSchema;
  assert.deepEqual(state.properties.timeline.anyOf.map((s: any) => s.type), ['string', 'null']);
});

test('searches, then reads an article as Markdown', async () => {
  const client = await connect();
  const found: any = await client.callTool({ name: 'search_articles', arguments: { query: 'foreclosure' } });
  const { slug, url: link } = found.structuredContent.results[0];
  const article = textOf(await client.callTool({ name: 'get_article', arguments: { slug } }));
  assert.match(article, /^# /);
  assert.ok(article.includes(`Source: ${link}`));
});

test('search respects the limit and returns [] when nothing matches', async () => {
  assert.equal((await content.searchArticles('sample', 5)).length, 2);
  assert.equal((await content.searchArticles('sample', 1)).length, 1);
  assert.deepEqual(await content.searchArticles('zzzz', 5), []);
});

test('returns structured state details, and a readable error for unknown states', async () => {
  const client = await connect();
  const mi: any = await client.callTool({ name: 'get_state_details', arguments: { state: 'mi' } });
  assert.equal(mi.structuredContent.name, 'Michigan');
  const missing = await client.callTool({ name: 'get_state_details', arguments: { state: 'ZZ' } });
  assert.equal(missing.isError, true);
});

test('hides backend errors from callers', async () => {
  const broken = createMcpHandler(() => createServer({
    ...content, getArticle: async () => { throw new Error('password=hunter2'); },
  }));
  const client = await connect(r => broken.fetch(r), '');
  const result = await client.callTool({ name: 'get_article', arguments: { slug: 'x' } });
  assert.equal(result.isError, true);
  assert.ok(!textOf(result).includes('hunter2'));
});

test('MCP_TOKEN locks the endpoint', async () => {
  process.env.MCP_TOKEN = 'secret';
  const post = (authorization?: string) => POST(new Request('http://test.local/mcp', {
    method: 'POST', body: '{}', headers: { 'content-type': 'application/json', ...(authorization && { authorization }) },
  }));
  assert.equal((await post()).status, 401);
  assert.equal((await post('Bearer wrong')).status, 401);
  assert.notEqual((await post('Bearer secret')).status, 401);
});
