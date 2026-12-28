import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './server.js';
import { sampleSource } from './source.js';

const source = sampleSource();
void serveStdio(() => createServer(source));
console.error('note-investing-kb running on stdio');
