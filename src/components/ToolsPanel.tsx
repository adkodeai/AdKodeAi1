import { useState } from 'react';
import { Wrench, Plus, Zap } from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  category: string;
  protocol: string;
  description: string;
}

export default function ToolsPanel() {
  const [tools] = useState<Tool[]>([
    {
      id: '1',
      name: 'fetchRepositories',
      category: 'data',
      protocol: 'GitHub MCP',
      description: 'Fetch repositories from GitHub',
    },
    {
      id: '2',
      name: 'createPage',
      category: 'automation',
      protocol: 'Notion MCP',
      description: 'Create a new page in Notion',
    },
    {
      id: '3',
      name: 'queryDatabase',
      category: 'data',
      protocol: 'Supabase MCP',
      description: 'Query Supabase database tables',
    },
    {
      id: '4',
      name: 'sendWebhook',
      category: 'api',
      protocol: 'Custom API',
      description: 'Send data via webhook',
    },
    {
      id: '5',
      name: 'analyzeCode',
      category: 'automation',
      protocol: 'GitHub MCP',
      description: 'Analyze code quality and patterns',
    },
  ]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'data':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'automation':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'api':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default:
        return 'bg-slate-700 text-slate-400 border-slate-600';
    }
  };

  return (
    <div className="p-4 space-y-3">
      <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700">
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">Create Tool</span>
      </button>

      <div className="space-y-2">
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-start space-x-3">
              <div className="bg-slate-700 rounded-lg p-2">
                <Wrench className="w-5 h-5 text-slate-300" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white font-mono">{tool.name}</h3>
                  <button className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors">
                    <Zap className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1">{tool.description}</p>
                <div className="flex items-center space-x-2 mt-3">
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(
                      tool.category
                    )}`}
                  >
                    {tool.category}
                  </span>
                  <span className="text-xs text-slate-500">{tool.protocol}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
