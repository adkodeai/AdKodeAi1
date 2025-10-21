import { Users, Network, Wrench } from 'lucide-react';

interface SidebarProps {
  activeView: 'agents' | 'protocols' | 'tools';
  onViewChange: (view: 'agents' | 'protocols' | 'tools') => void;
}

export default function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'agents' as const, icon: Users, label: 'Agents' },
    { id: 'protocols' as const, icon: Network, label: 'Protocols' },
    { id: 'tools' as const, icon: Wrench, label: 'Tools' },
  ];

  return (
    <div className="w-64 bg-slate-900/50 border-r border-slate-800 p-4">
      <nav className="space-y-2 mt-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
