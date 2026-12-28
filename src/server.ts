import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import type { ContentSource } from './source.js';

const ok = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }] });
const fail = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true });
const annotations = { readOnlyHint: true };

export function createServer(source: ContentSource): McpServer {
  const server = new McpServer({ name: 'note-investing-kb', version: '0.1.0' });

  server.registerTool('search_articles', {
    description: 'Search mortgage-note articles by keyword. Returns titles, slugs and URLs; call get_article for the text.',
    inputSchema: z.object({ query: z.string().min(2), limit: z.number().int().min(1).max(20).default(5) }),
    annotations,
  }, async ({ query, limit }) => ok(await source.searchArticles(query, limit)));

  server.registerTool('get_article', {
    description: 'Get one article by the slug returned from search_articles. Cite its url when using it.',
    inputSchema: z.object({ slug: z.string() }),
    annotations,
  }, async ({ slug }) => {
    const article = await source.getArticle(slug);
    return article ? ok(article) : fail(`No article "${slug}". Use search_articles to find valid slugs.`);
  });

  server.registerTool('get_state_details', {
    description: 'Get foreclosure details for one US state. Informational only, not legal advice; cite sourceUrl and the asOf date.',
    inputSchema: z.object({ state: z.string().length(2).describe('Two-letter code, e.g. MI') }),
    annotations,
  }, async ({ state }) => {
    const details = await source.getState(state);
    return details ? ok(details) : fail(`No data for "${state}".`);
  });

  return server;
}
