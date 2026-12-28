# note-investing-mcp

An example [MCP](https://modelcontextprotocol.io) server that lets AI assistants search a mortgage-note knowledge base and look up state foreclosure details.

This is an independent proof of concept. It is not affiliated with or endorsed by any site, and **all data in this repo is placeholder data**.

## Tools

All tools are read-only.

| Tool | Input | Returns |
|---|---|---|
| `search_articles` | `query`, `limit` | Titles, slugs and URLs |
| `get_article` | `slug` | One full article with its URL |
| `get_state_details` | `state` (e.g. `MI`) | Foreclosure fields, source URL and as-of date |

## Try it

Requires Node 20 or later.

```sh
npm install
npx @modelcontextprotocol/inspector npx tsx src/stdio.ts
```

To run it over HTTP at `http://127.0.0.1:3000/mcp`, use `npm run http`.
Run the checks with `npm test` and `npm run typecheck`.

## Adopting it for a real site

1. Implement the three methods of `ContentSource` in `src/source.ts` against your CMS or database. The tools in `src/server.ts` don't need to change.
2. Expose it from your site. In a Next.js app, a route such as `app/mcp/route.ts` would look like this (a sketch, not tested in Next.js):

   ```ts
   import { createMcpHandler } from '@modelcontextprotocol/server';
   import { createServer } from '@/mcp/server';
   import { mySource } from '@/mcp/my-source';

   const handler = createMcpHandler(() => createServer(mySource));
   export const POST = (req: Request) => handler.fetch(req);
   ```

3. Before launch, decide what is public and what is members-only, then add authentication, host and origin checks, and rate limiting.

The site owner controls which content is returned and can require a link back on every result.

## License

MIT. The license covers this code only, not any site's content.
