# note-investing-mcp

A drop-in [MCP](https://modelcontextprotocol.io) endpoint for a Next.js site. It lets AI assistants search a mortgage-note knowledge base and look up state foreclosure details, with links back to the site.

This is an independent example. It is not affiliated with or endorsed by any site, and **all data in this repo is placeholder data**.

| Tool | Input | Returns |
|---|---|---|
| `search_articles` | `query`, `limit` | Titles, slugs and URLs |
| `get_article` | `slug` | One article as Markdown, with its source link |
| `get_state_details` | `state` (e.g. `MI`) | Foreclosure fields, source URL and as-of date |

All tools are read-only.

## Add it to your site

You need a Next.js site that uses the App Router, and Node 20 or later.

### 1. Copy the files

Copy the contents of `drop-in/` into your project root, or into `src/` if your `app` folder is there. This adds four files:

```
app/mcp/route.ts     the endpoint, at /mcp
lib/mcp/server.ts    the three tools
lib/mcp/source.ts    the data format your content must match
lib/mcp/content.ts   the only file you need to edit
```

### 2. Install the packages

```sh
npm install @modelcontextprotocol/server zod@^4
```

If your site already uses zod 3, this upgrades it, so check your own schemas afterwards.

### 3. Check that it runs

In your Next.js project (not this repo, which has no site to run), start the site with `npm run dev`. Leave it running, then in another terminal:

```sh
npx @modelcontextprotocol/inspector --cli http://localhost:3000/mcp --transport http --method tools/call --tool-name get_state_details --tool-arg state=MI
```

You should see the placeholder Michigan record. If you get `fetch failed`, the site isn't running or is on a different port: use the URL that `npm run dev` prints.

No site yet? See [Try it without a website](#try-it-without-a-website).

### 4. Connect your content

In `lib/mcp/content.ts`, replace the placeholder data with calls to your CMS or database:

| Function | What to return |
|---|---|
| `searchArticles(query, limit)` | Best matches first, or `[]` |
| `getArticle(slug)` | The article body as Markdown, or `undefined` |
| `getState(code)` | The state's record, or `undefined`. Use `null` for fields you don't have |

Return only content that is already public. Leave out drafts and members-only material here, because nothing later in the chain filters it.

### 5. Preview it privately

Set an `MCP_TOKEN` environment variable to a long random value. The endpoint then rejects requests that don't send `Authorization: Bearer <token>`. In Claude Code:

```sh
claude mcp add --transport http notes-kb https://your-site.com/mcp --header "Authorization: Bearer <token>"
```

### 6. Launch

- Add a rate limit for `/mcp` at your host or firewall. This code doesn't include one.
- If your site has middleware (or a Next.js `proxy.ts`) that redirects signed-out visitors, exclude `/mcp`.
- Remove `MCP_TOKEN` to open the endpoint to everyone. **Without the token, `/mcp` is public as soon as you deploy.**

To remove the feature, delete `app/mcp` and `lib/mcp`.

## Try it without a website

From a clone of this repo:

```sh
npm install
npx @modelcontextprotocol/inspector npx tsx dev/stdio.ts
```

This opens the MCP Inspector in your browser. Connect, list the tools, then run `get_state_details` with `MI`. To do the same without a browser:

```sh
npx @modelcontextprotocol/inspector --cli npx tsx dev/stdio.ts --method tools/call --tool-name get_state_details --tool-arg state=MI
```

Run the checks with `npm test` and `npm run typecheck`.

## License

MIT. The license covers this code only, not any site's content.
