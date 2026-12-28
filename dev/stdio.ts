// Runs the tools locally, without a website, for trying them out.
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { content } from '../drop-in/lib/mcp/content';
import { createServer } from '../drop-in/lib/mcp/server';

void serveStdio(() => createServer(content));
console.error('note-investing-kb running on stdio');
