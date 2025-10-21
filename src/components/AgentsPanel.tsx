import { useState, useEffect } from 'react';
import { Bot, Plus, Play, Pause, Trash2, X } from 'lucide-react';
import { Agent } from '../lib/supabase';
import { agentOperations } from '../lib/database';

export default function AgentsPanel() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAgent, setNewAgent] = useState({
    name: '',
    description: '',
    model: 'gpt-4',
    system_prompt: '',
  });

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const data = await agentOperations.getAll();
      setAgents(data);
    } catch (error) {
      console.error('Failed to load agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAgent = async () => {
    if (!newAgent.name.trim()) return;

    try {
      const created = await agentOperations.create({
        ...newAgent,
        config: {},
        status: 'active',
      });
      setAgents([created, ...agents]);
      setShowCreateModal(false);
      setNewAgent({ name: '', description: '', model: 'gpt-4', system_prompt: '' });
    } catch (error) {
      console.error('Failed to create agent:', error);
      alert('Failed to create agent. Please ensure the database is set up.');
    }
  };

  const toggleAgentStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'paused' : 'active';
      await agentOperations.update(id, { status: newStatus as 'active' | 'paused' });
      setAgents(agents.map(agent =>
        agent.id === id ? { ...agent, status: newStatus as 'active' | 'paused' } : agent
      ));
    } catch (error) {
      console.error('Failed to toggle agent status:', error);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this agent?')) return;

    try {
      await agentOperations.delete(id);
      setAgents(agents.filter(agent => agent.id !== id));
    } catch (error) {
      console.error('Failed to delete agent:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <div className="text-slate-400">Loading agents...</div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      <button
        onClick={() => setShowCreateModal(true)}
        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
      >
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">Create New Agent</span>
      </button>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-xl border border-slate-700 p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create New Agent</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                  className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-600"
                  placeholder="Code Assistant"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Description</label>
                <textarea
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                  className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-600"
                  placeholder="Helps with code generation"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Model</label>
                <select
                  value={newAgent.model}
                  onChange={(e) => setNewAgent({ ...newAgent, model: e.target.value })}
                  className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-600"
                >
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="claude-3-opus">Claude 3 Opus</option>
                  <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">System Prompt (Optional)</label>
                <textarea
                  value={newAgent.system_prompt}
                  onChange={(e) => setNewAgent({ ...newAgent, system_prompt: e.target.value })}
                  className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-600"
                  placeholder="You are a helpful coding assistant..."
                  rows={3}
                />
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleCreateAgent}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-4 py-2 transition-colors"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg px-4 py-2 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {agents.length === 0 ? (
        <div className="text-center text-slate-400 py-8">
          <Bot className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No agents yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="bg-slate-700 rounded-lg p-2">
                    <Bot className="w-5 h-5 text-slate-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{agent.description}</p>
                    <div className="flex items-center space-x-2 mt-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          agent.status === 'active'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            agent.status === 'active' ? 'bg-green-400' : 'bg-slate-500'
                          }`}
                        />
                        {agent.status === 'active' ? 'Active' : 'Paused'}
                      </span>
                      <span className="text-xs text-slate-500">{agent.model}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => toggleAgentStatus(agent.id, agent.status)}
                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                    title={agent.status === 'active' ? 'Pause' : 'Start'}
                  >
                    {agent.status === 'active' ? (
                      <Pause className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Play className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteAgent(agent.id)}
                    className="p-2 hover:bg-red-900/50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
