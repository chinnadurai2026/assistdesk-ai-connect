// Serves the AssistDesk demo and its read-only help-article MCP endpoint.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { HELP_DESK_TOOLS, SEARCH_ARTICLES, searchArticles } from './articles.mjs';

const PORT = Number(process.env.PORT ?? 7107);
const MAX_BODY_BYTES = 64 * 1024;

function helpDeskServer() {
  const server = new Server({ name: 'assistdesk-demo', version: '1.0.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: HELP_DESK_TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_ARTICLES) {
      return { isError: true, content: [{ type: 'text', text: 'This demo only provides public help article search.' }] };
    }
    const found = searchArticles(params.arguments ?? {});
    if ('error' in found) {
      return { isError: true, content: [{ type: 'text', text: found.error }] };
    }
    return { content: [{ type: 'text', text: JSON.stringify(found.articles) }] };
  });
  return server;
}

async function handleMcp(request, response) {
  if (request.method !== 'POST') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }

  const server = helpDeskServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  let body;
  try {
    body = await readBoundedBody(request);
  } catch (error) {
    if (error.message === 'Request body is too large.') {
      response.writeHead(413).end();
      return;
    }
    response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('Invalid JSON request body.');
    return;
  }
  await transport.handleRequest(request, response, body);
}

async function readBoundedBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new Error('Request body is too large.');
    }
    chunks.push(chunk);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : undefined;
}

async function handlePage(response) {
  const page = await readFile(new URL('./index.html', import.meta.url));
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'x-content-type-options': 'nosniff' }).end(page);
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const handled = pathname === '/api/mcp' ? handleMcp(request, response) : handlePage(response);
  handled.catch((error) => {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500).end();
    } else {
      response.destroy();
    }
  });
}).listen(PORT, () => console.log(`AssistDesk on http://localhost:${PORT}`));
