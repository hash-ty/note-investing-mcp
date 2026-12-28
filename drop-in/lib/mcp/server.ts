import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { ArticleSummary, StateDetails, type ContentSource } from './source';

// Defines the three tools. You shouldn't need to edit this file, except to change names or descriptions.

const text = (value: string) => [{ type: 'text' as const, text: value }];
const fail = (message: string) => ({ content: text(message), isError: true });
const annotations = { readOnlyHint: true };

/** Log the real error on the server; never send backend details to the caller. */
async function guard<T>(run: () => Promise<T>) {
  try {
    return await run();
  } catch (error) {
    console.error('[mcp] content source failed', error);
    return fail('The knowledge base is temporarily unavailable. Try again later.');
  }
}

export function createServer(source: ContentSource): McpServer {
  const server = new McpServer({ name: 'note-investing-kb', version: '0.2.0' });

  server.registerTool('search_articles', {
    description: 'Search mortgage-note articles by keyword. Returns titles, slugs and URLs; call get_article for the text.',
    inputSchema: z.object({
      query: z.string().min(2).max(200),
      limit: z.number().int().min(1).max(20).default(5),
    }),
    outputSchema: z.object({ results: z.array(ArticleSummary) }),
    annotations,
  }, ({ query, limit }) => guard(async () => {
    const data = { results: await source.searchArticles(query, limit) };
    return { content: text(JSON.stringify(data)), structuredContent: data };
  }));

  server.registerTool('get_article', {
    description: 'Get one article as Markdown, by the slug returned from search_articles. Cite its source link when using it.',
    inputSchema: z.object({ slug: z.string().min(1).max(200) }),
    annotations,
  }, ({ slug }) => guard(async () => {
    const a = await source.getArticle(slug);
    if (!a) return fail(`No article "${slug}". Use search_articles to find valid slugs.`);
    return { content: text(`# ${a.title}\n\nSource: ${a.url}\n\n${a.markdown}`) };
  }));

  server.registerTool('get_state_details', {
    description: 'Get foreclosure details for one US state. Informational only, not legal advice; cite sourceUrl and the asOf date.',
    inputSchema: z.object({
      state: z.string().regex(/^[A-Za-z]{2}$/).describe('Two-letter code, e.g. MI'),
    }),
    outputSchema: StateDetails,
    annotations,
  }, ({ state }) => guard(async () => {
    const code = state.toUpperCase();
    const data = await source.getState(code);
    if (!data) return fail(`No data for "${code}".`);
    return { content: text(JSON.stringify(data)), structuredContent: data };
  }));

  return server;
}
