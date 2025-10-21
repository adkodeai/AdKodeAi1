import { useState } from 'react';
import { Network, Plus, Check, AlertCircle } from 'lucide-react';

interface Protocol {
  id: string;
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error';
  endpoint: string;
}

export default function ProtocolsPanel() {
  const [protocols] = useState<Protocol[]>([
    {
      id: '1',
      name: 'GitHub MCP',
      type: 'github',
      status: 'connected',
      endpoint: 'https://api.github.com',
    },
    {
      id: '2',
      name: 'Notion MCP',
      type: 'notion',
      status: 'connected',
      endpoint: 'https://api.notion.com',
    },
    {
      id: '3',
      name: 'Supabase MCP',
      type: 'supabase',
      status: 'connected',
      endpoint: 'https://api.supabase.io',
    },
    {
      id: '4',
      name: 'Custom API',
      type: 'custom',
      status: 'disconnected',
      endpoint: 'https://custom-api.com',
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <Check className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'error':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-slate-700 text-slate-400 border-slate-600';
    }
  };

  return (
    <div className="p-4 space-y-3">
      <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700">
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">Add Protocol</span>
      </button>

      <div className="space-y-2">
        {protocols.map((protocol) => (
          <div
            key={protocol.id}
            className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-start space-x-3">
              <div className="bg-slate-700 rounded-lg p-2">
                <Network className="w-5 h-5 text-slate-300" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">{protocol.name}</h3>
                  <div
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      protocol.status
                    )}`}
                  >
                    {getStatusIcon(protocol.status)}
                    <span className="ml-1.5 capitalize">{protocol.status}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Type: <span className="text-slate-300">{protocol.type}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1 truncate">{protocol.endpoint}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
