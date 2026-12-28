// Local demo only. Add auth and rate limiting before exposing this publicly.
import { createServer as createHttpServer } from 'node:http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler, localhostHostValidation, localhostOriginValidation } from '@modelcontextprotocol/node';
import { createServer } from './server.js';
import { sampleSource } from './source.js';

const source = sampleSource();
const handle = toNodeHandler(createMcpHandler(() => createServer(source)));
const validHost = localhostHostValidation();
const validOrigin = localhostOriginValidation();

createHttpServer((req, res) => {
  if (!validHost(req, res) || !validOrigin(req, res)) return;
  if (req.url !== '/mcp') { res.writeHead(404).end(); return; }
  void handle(req, res);
}).listen(3000, '127.0.0.1', () => console.error('http://127.0.0.1:3000/mcp'));
