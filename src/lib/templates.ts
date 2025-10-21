export interface MCPTemplate {
  name: string;
  files: Record<string, string>;
}

export function generateMCPServer(name: string, type: string): MCPTemplate {
  const serverName = name.toLowerCase().replace(/\s+/g, '-');
  const normalizedType = type.toLowerCase();

  const { extraDependencies, envExample, toolsMarkdown, serverCode } =
    getServerTemplateParts(name, normalizedType);

  return {
    name: serverName,
    files: {
      'package.json': JSON.stringify(
        {
          name: `${serverName}-mcp`,
          version: '1.0.0',
          description: `MCP Server for ${name}`,
          type: 'module',
          main: 'dist/index.js',
          scripts: {
            build: 'tsc',
            dev: 'tsx src/index.ts',
            start: 'node dist/index.js',
          },
          dependencies: {
            '@modelcontextprotocol/sdk': '^0.5.0',
            dotenv: '^16.4.5',
            ...extraDependencies,
          },
          devDependencies: {
            '@types/node': '^20.0.0',
            typescript: '^5.0.0',
            tsx: '^4.0.0',
          },
        },
        null,
        2
      ),

      'tsconfig.json': JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            module: 'Node16',
            moduleResolution: 'Node16',
            outDir: './dist',
            rootDir: './src',
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            forceConsistentCasingInFileNames: true,
          },
          include: ['src/**/*'],
          exclude: ['node_modules', 'dist'],
        },
        null,
        2
      ),

      'src/index.ts': serverCode,

      'README.md': generateReadme(name, serverName, toolsMarkdown),

      '.env.example': envExample,

      '.gitignore': `node_modules/
dist/
*.log
.env
.DS_Store`,
    },
  };
}

function getServerTemplateParts(
  name: string,
  type: string
): {
  extraDependencies: Record<string, string>;
  envExample: string;
  toolsMarkdown: string;
  serverCode: string;
} {
  switch (type) {
    case 'github':
      return {
        extraDependencies: { '@octokit/rest': '^21.0.0' },
        envExample: `# GitHub MCP Server
GITHUB_TOKEN=your_github_pat
`,
        toolsMarkdown:
          '- `search_repos`: Search repositories by keyword\n- `list_issues`: List issues in a repository\n- `create_issue`: Create an issue in a repository\n- `get_file`: Fetch file contents from a repository',
        serverCode: generateGithubServerCode(name),
      };
    case 'notion':
      return {
        extraDependencies: { '@notionhq/client': '^2.2.15' },
        envExample: `# Notion MCP Server
NOTION_TOKEN=your_notion_internal_integration_token
`,
        toolsMarkdown:
          '- `search_pages`: Search pages and databases\n- `query_database`: Query a database\n- `create_page`: Create a page in a database\n- `get_page`: Retrieve a page by ID',
        serverCode: generateNotionServerCode(name),
      };
    case 'supabase':
      return {
        extraDependencies: { '@supabase/supabase-js': '^2.57.4' },
        envExample: `# Supabase MCP Server
SUPABASE_URL=your_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
`,
        toolsMarkdown:
          '- `select`: Run a select on a table\n- `insert`: Insert rows into a table\n- `update`: Update rows in a table',
        serverCode: generateSupabaseServerCode(name),
      };
    case 'arxiv':
      return {
        extraDependencies: {},
        envExample: `# arXiv MCP Server
# No API key required
`,
        toolsMarkdown:
          '- `search_papers`: Search arXiv with a query and return basic metadata',
        serverCode: generateArxivServerCode(name),
      };
    case 'semantic scholar':
    case 'semanticscholar':
    case 'semantic_scholar':
      return {
        extraDependencies: {},
        envExample: `# Semantic Scholar MCP Server
# No API key required for public search
`,
        toolsMarkdown:
          '- `search_papers`: Search Semantic Scholar and return paper metadata',
        serverCode: generateSemanticScholarServerCode(name),
      };
    default:
      return {
        extraDependencies: {},
        envExample: `# Generic MCP Server\n# No environment variables by default\n`,
        toolsMarkdown: '- `get_data`: Example tool that echoes your query',
        serverCode: generateGenericServerCode(name, type),
      };
  }
}

function generateGenericServerCode(name: string, type: string): string {
  return `import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

// ${name} MCP Server (generic: ${type})
const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_data',
      description: 'Echo back your query parameter',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Arbitrary text' } },
        required: ['query'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'get_data': {
      const { query } = (args as { query: string }) ?? { query: '' };
      return { content: [{ type: 'text', text: JSON.stringify({ query }, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateGithubServerCode(name: string): string {
  return `import 'dotenv/config';
import { Octokit } from '@octokit/rest';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'search_repos',
      description: 'Search GitHub repositories by keyword',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string' }, per_page: { type: 'number' } },
        required: ['query'],
      },
    },
    {
      name: 'list_issues',
      description: 'List issues for a repository',
      inputSchema: {
        type: 'object',
        properties: {
          owner: { type: 'string' },
          repo: { type: 'string' },
          state: { type: 'string', enum: ['open', 'closed', 'all'] },
        },
        required: ['owner', 'repo'],
      },
    },
    {
      name: 'create_issue',
      description: 'Create an issue in a repository',
      inputSchema: {
        type: 'object',
        properties: {
          owner: { type: 'string' },
          repo: { type: 'string' },
          title: { type: 'string' },
          body: { type: 'string' },
        },
        required: ['owner', 'repo', 'title'],
      },
    },
    {
      name: 'get_file',
      description: 'Get file contents from a repository',
      inputSchema: {
        type: 'object',
        properties: {
          owner: { type: 'string' },
          repo: { type: 'string' },
          path: { type: 'string' },
          ref: { type: 'string' },
        },
        required: ['owner', 'repo', 'path'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'search_repos': {
      const { query, per_page = 10 } = (args as { query: string; per_page?: number }) ?? { query: '' };
      const response = await octokit.search.repos({ q: query, per_page });
      const results = response.data.items.map((r) => ({
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        stargazers_count: r.stargazers_count,
        html_url: r.html_url,
      }));
      return { content: [{ type: 'text', text: JSON.stringify({ results }, null, 2) }] };
    }
    case 'list_issues': {
      const { owner, repo, state = 'open' } = (args as { owner: string; repo: string; state?: 'open' | 'closed' | 'all' })!;
      const response = await octokit.issues.listForRepo({ owner, repo, state });
      const issues = response.data.map((i) => ({ number: i.number, title: i.title, state: i.state, html_url: i.html_url }));
      return { content: [{ type: 'text', text: JSON.stringify({ issues }, null, 2) }] };
    }
    case 'create_issue': {
      const { owner, repo, title, body } = (args as { owner: string; repo: string; title: string; body?: string })!;
      const response = await octokit.issues.create({ owner, repo, title, body });
      return { content: [{ type: 'text', text: JSON.stringify({ issue: { number: response.data.number, html_url: response.data.html_url } }, null, 2) }] };
    }
    case 'get_file': {
      const { owner, repo, path, ref } = (args as { owner: string; repo: string; path: string; ref?: string })!;
      const response = await octokit.repos.getContent({ owner, repo, path, ref });
      if (!Array.isArray(response.data) && 'content' in response.data) {
        const decoded = Buffer.from((response.data as any).content, 'base64').toString('utf-8');
        return { content: [{ type: 'text', text: decoded }] };
      }
      return { content: [{ type: 'text', text: JSON.stringify(response.data, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  if (!process.env.GITHUB_TOKEN) {
    console.error('Missing GITHUB_TOKEN');
  }
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateNotionServerCode(name: string): string {
  return `import 'dotenv/config';
import { Client } from '@notionhq/client';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const notion = new Client({ auth: process.env.NOTION_TOKEN });

const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'search_pages',
      description: 'Search Notion pages and databases',
      inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
    },
    {
      name: 'query_database',
      description: 'Query a Notion database by ID',
      inputSchema: {
        type: 'object',
        properties: { databaseId: { type: 'string' }, filter: { type: 'string', description: 'JSON filter' } },
        required: ['databaseId'],
      },
    },
    {
      name: 'create_page',
      description: 'Create a page in a database with a title',
      inputSchema: {
        type: 'object',
        properties: {
          databaseId: { type: 'string' },
          title: { type: 'string' },
          titlePropertyName: { type: 'string', description: 'Defaults to "Name"' },
          properties: { type: 'string', description: 'Optional JSON for additional properties' },
        },
        required: ['databaseId', 'title'],
      },
    },
    {
      name: 'get_page',
      description: 'Retrieve a page by ID',
      inputSchema: { type: 'object', properties: { pageId: { type: 'string' } }, required: ['pageId'] },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'search_pages': {
      const { query } = (args as { query: string })!;
      const response = await notion.search({ query });
      const results = response.results.map((r: any) => ({ id: r.id, object: r.object }));
      return { content: [{ type: 'text', text: JSON.stringify({ results }, null, 2) }] };
    }
    case 'query_database': {
      const { databaseId, filter } = (args as { databaseId: string; filter?: string })!;
      const parsedFilter = filter ? JSON.parse(filter) : undefined;
      const response = await notion.databases.query({ database_id: databaseId, filter: parsedFilter as any });
      const rows = response.results.map((r: any) => ({ id: r.id }));
      return { content: [{ type: 'text', text: JSON.stringify({ rows }, null, 2) }] };
    }
    case 'create_page': {
      const { databaseId, title, titlePropertyName = 'Name', properties } = (args as any) ?? {};
      const extra = properties ? JSON.parse(properties as string) : {};
      const response = await notion.pages.create({
        parent: { database_id: databaseId },
        properties: {
          [titlePropertyName]: { title: [{ type: 'text', text: { content: title } }] },
          ...extra,
        },
      } as any);
      return { content: [{ type: 'text', text: JSON.stringify({ page: { id: (response as any).id } }, null, 2) }] };
    }
    case 'get_page': {
      const { pageId } = (args as { pageId: string })!;
      const page = await notion.pages.retrieve({ page_id: pageId });
      return { content: [{ type: 'text', text: JSON.stringify(page, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  if (!process.env.NOTION_TOKEN) {
    console.error('Missing NOTION_TOKEN');
  }
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateSupabaseServerCode(name: string): string {
  return `import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'select',
      description: 'Select from a table',
      inputSchema: {
        type: 'object',
        properties: {
          table: { type: 'string' },
          columns: { type: 'string', description: 'e.g. * or id,name' },
          match: { type: 'string', description: 'JSON equality filters' },
          limit: { type: 'number' },
        },
        required: ['table', 'columns'],
      },
    },
    {
      name: 'insert',
      description: 'Insert rows into a table',
      inputSchema: {
        type: 'object',
        properties: { table: { type: 'string' }, rows: { type: 'string', description: 'JSON array of rows' } },
        required: ['table', 'rows'],
      },
    },
    {
      name: 'update',
      description: 'Update rows in a table',
      inputSchema: {
        type: 'object',
        properties: {
          table: { type: 'string' },
          match: { type: 'string', description: 'JSON equality filters' },
          values: { type: 'string', description: 'JSON object of columns to update' },
        },
        required: ['table', 'match', 'values'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'select': {
      const { table, columns, match, limit } = (args as any) ?? {};
      const query = supabase.from(table).select(columns);
      if (match) query.match(JSON.parse(match));
      if (limit) query.limit(Number(limit));
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return { content: [{ type: 'text', text: JSON.stringify({ data }, null, 2) }] };
    }
    case 'insert': {
      const { table, rows } = (args as any) ?? {};
      const payload = JSON.parse(rows);
      const { data, error } = await supabase.from(table).insert(payload).select('*');
      if (error) throw new Error(error.message);
      return { content: [{ type: 'text', text: JSON.stringify({ data }, null, 2) }] };
    }
    case 'update': {
      const { table, match, values } = (args as any) ?? {};
      const where = JSON.parse(match);
      const setValues = JSON.parse(values);
      const { data, error } = await supabase.from(table).update(setValues).match(where).select('*');
      if (error) throw new Error(error.message);
      return { content: [{ type: 'text', text: JSON.stringify({ data }, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateArxivServerCode(name: string): string {
  return `import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

async function searchArxiv(query: string, maxResults: number) {
  const url = new URL('http://export.arxiv.org/api/query');
  url.searchParams.set('search_query', query);
  url.searchParams.set('start', '0');
  url.searchParams.set('max_results', String(maxResults));
  const res = await fetch(url);
  const text = await res.text();
  // Minimal parsing to extract title and id link from entries
  const entries: Array<{ title: string; link: string }> = [];
  const entryRegex = /<entry>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<id>([\s\S]*?)<\/id>[\s\S]*?<\/entry>/g;
  let m: RegExpExecArray | null;
  while ((m = entryRegex.exec(text)) !== null) {
    const title = m[1].replace(/\n/g, ' ').trim();
    const link = m[2].trim();
    entries.push({ title, link });
  }
  return entries;
}

const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'search_papers',
      description: 'Search arXiv for papers',
      inputSchema: { type: 'object', properties: { query: { type: 'string' }, maxResults: { type: 'number' } }, required: ['query'] },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'search_papers': {
      const { query, maxResults = 5 } = (args as { query: string; maxResults?: number }) ?? { query: '' };
      const results = await searchArxiv(query, Number(maxResults));
      return { content: [{ type: 'text', text: JSON.stringify({ results }, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateSemanticScholarServerCode(name: string): string {
  return `import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

async function searchSemanticScholar(query: string, limit: number) {
  const url = new URL('https://api.semanticscholar.org/graph/v1/paper/search');
  url.searchParams.set('query', query);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('fields', 'title,year,url,authors');
  const res = await fetch(url);
  if (!res.ok) throw new Error('Semantic Scholar API error: ' + res.status);
  const json = await res.json();
  return (json.data || []).map((p: any) => ({ title: p.title, year: p.year, url: p.url, authors: (p.authors || []).map((a: any) => a.name) }));
}

const server = new Server(
  { name: '${name.toLowerCase().replace(/\s+/g, '-')}', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'search_papers',
      description: 'Search Semantic Scholar for papers',
      inputSchema: { type: 'object', properties: { query: { type: 'string' }, limit: { type: 'number' } }, required: ['query'] },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;
  switch (toolName) {
    case 'search_papers': {
      const { query, limit = 5 } = (args as { query: string; limit?: number }) ?? { query: '' };
      const results = await searchSemanticScholar(query, Number(limit));
      return { content: [{ type: 'text', text: JSON.stringify({ results }, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
`;
}

function generateReadme(name: string, serverName: string, toolsMarkdown: string): string {
  return `# ${name} MCP Server

A Model Context Protocol (MCP) server for ${name} integration.

## Features

- Connect to ${name} API or data source
- Execute queries and operations via MCP tools
- Fully typed with TypeScript

## Installation

\`\`\`bash
npm install
\`\`\`

## Development

\`\`\`bash
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`

## Usage

Configure this server in your MCP client configuration:

\`\`\`json
{
  "mcpServers": {
    "${serverName}": {
      "command": "node",
      "args": ["/path/to/${serverName}-mcp/dist/index.js"]
    }
  }
}
\`\`\`

## Available Tools

${toolsMarkdown}

## Environment

See \`.env.example\` for required variables.

## License

MIT
`;
}

export function generateAgentTemplate(name: string, model: string, purpose: string): MCPTemplate {
  const agentName = name.toLowerCase().replace(/\s+/g, '-');

  return {
    name: agentName,
    files: {
      'package.json': JSON.stringify({
        name: `${agentName}-agent`,
        version: '1.0.0',
        description: `AI Agent: ${name}`,
        type: 'module',
        main: 'dist/index.js',
        scripts: {
          build: 'tsc',
          dev: 'tsx src/index.ts',
          start: 'node dist/index.js'
        },
        dependencies: {
          'openai': '^4.0.0',
          'dotenv': '^16.0.0'
        },
        devDependencies: {
          '@types/node': '^20.0.0',
          'typescript': '^5.0.0',
          'tsx': '^4.0.0'
        }
      }, null, 2),

      'src/index.ts': generateAgentCode(name, model, purpose),

      '.env.example': `OPENAI_API_KEY=your_api_key_here
MODEL=${model}`,

      'README.md': `# ${name} Agent

${purpose}

## Setup

1. Copy \`.env.example\` to \`.env\`
2. Add your API keys
3. Run \`npm install\`
4. Run \`npm run dev\`
`
    }
  };
}

function generateAgentCode(name: string, model: string, purpose: string): string {
  return `import OpenAI from 'openai';
import * as dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function runAgent(prompt: string) {
  console.log('${name} Agent Starting...');
  console.log('Purpose: ${purpose}');
  console.log('\\nProcessing prompt:', prompt);

  const response = await openai.chat.completions.create({
    model: '${model}',
    messages: [
      {
        role: 'system',
        content: '${purpose}',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const result = response.choices[0].message.content;
  console.log('\\nResponse:', result);

  return result;
}

// Example usage
const examplePrompt = 'Hello, please introduce yourself.';
runAgent(examplePrompt);
`;
}
