export interface MCPTemplate {
  name: string;
  files: Record<string, string>;
}

export function generateMCPServer(name: string, type: string): MCPTemplate {
  const serverName = name.toLowerCase().replace(/\s+/g, '-');

  return {
    name: serverName,
    files: {
      'package.json': JSON.stringify({
        name: `${serverName}-mcp`,
        version: '1.0.0',
        description: `MCP Server for ${name}`,
        type: 'module',
        main: 'dist/index.js',
        scripts: {
          build: 'tsc',
          dev: 'tsx src/index.ts',
          start: 'node dist/index.js'
        },
        dependencies: {
          '@modelcontextprotocol/sdk': '^0.5.0'
        },
        devDependencies: {
          '@types/node': '^20.0.0',
          'typescript': '^5.0.0',
          'tsx': '^4.0.0'
        }
      }, null, 2),

      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'Node16',
          moduleResolution: 'Node16',
          outDir: './dist',
          rootDir: './src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true
        },
        include: ['src/**/*'],
        exclude: ['node_modules', 'dist']
      }, null, 2),

      'src/index.ts': generateServerCode(name, type),

      'README.md': generateReadme(name, serverName),

      '.gitignore': `node_modules/
dist/
*.log
.env
.DS_Store`
    }
  };
}

function generateServerCode(name: string, type: string): string {
  return `import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// ${name} MCP Server
const server = new Server(
  {
    name: '${name.toLowerCase().replace(/\s+/g, '-')}',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_data',
        description: 'Fetch data from ${name}',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Query parameter',
            },
          },
          required: ['query'],
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name: toolName, arguments: args } = request.params;

  switch (toolName) {
    case 'get_data': {
      const { query } = args as { query: string };

      // TODO: Implement actual ${type} integration
      return {
        content: [
          {
            type: 'text',
            text: \`Data retrieved for query: \${query}\`,
          },
        ],
      };
    }

    default:
      throw new Error(\`Unknown tool: \${toolName}\`);
  }
});

// Start server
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

function generateReadme(name: string, serverName: string): string {
  return `# ${name} MCP Server

A Model Context Protocol (MCP) server for ${name} integration.

## Features

- Connect to ${name} API
- Execute queries and operations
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

- \`get_data\`: Fetch data from ${name}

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
