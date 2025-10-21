import { useState } from 'react';
import { Brain, Users, Network, Wrench } from 'lucide-react';
import Sidebar from './components/Sidebar';
import CodeEditor from './components/CodeEditor';
import ChatInterface from './components/ChatInterface';
import AgentsPanel from './components/AgentsPanel';
import ProtocolsPanel from './components/ProtocolsPanel';
import ToolsPanel from './components/ToolsPanel';

type View = 'agents' | 'protocols' | 'tools';

function App() {
  const [activeView, setActiveView] = useState<View>('agents');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      <div className="flex-1 flex">
        <div className="flex-1 p-6">
          <header className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">AdKode</h1>
                <p className="text-slate-400 mt-1">Protocol</p>
              </div>
              <div className="flex items-center space-x-3 px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
                <Brain className="w-5 h-5 text-pink-400" />
                <span className="text-sm font-medium text-slate-200">IQ AI</span>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-2 gap-6 h-[calc(100vh-180px)]">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
              <div className="border-b border-slate-800 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-300">
                  {activeView === 'agents' && 'Agent Management'}
                  {activeView === 'protocols' && 'Protocol Registry'}
                  {activeView === 'tools' && 'Tools & Integrations'}
                </h2>
              </div>
              <div className="overflow-y-auto h-[calc(100%-60px)]">
                {activeView === 'agents' && <AgentsPanel />}
                {activeView === 'protocols' && <ProtocolsPanel />}
                {activeView === 'tools' && <ToolsPanel />}
              </div>
            </div>

            <CodeEditor />
          </div>
        </div>

        <ChatInterface />
      </div>
    </div>
  );
}

export default App;
