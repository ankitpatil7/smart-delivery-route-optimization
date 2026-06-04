import React from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Truck, 
  Users, 
  Map, 
  Play, 
  BarChart3, 
  FileText, 
  Settings, 
  LogOut, 
  Warehouse,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'deliveries', name: 'Deliveries', icon: MapPin },
    { id: 'vehicles', name: 'Vehicles', icon: Truck },
    { id: 'drivers', name: 'Drivers', icon: Users },
    { id: 'optimize', name: 'Route Solver', icon: Map },
    { id: 'tracking', name: 'Live Tracking', icon: Play },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'reports', name: 'Reports', icon: FileText },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-950 text-white flex flex-col h-full border-r border-slate-800 shadow-xl select-none z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-brand-500 p-2.5 rounded-xl shadow-lg shadow-brand-500/30 flex items-center justify-center">
          <Warehouse className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white to-brand-300 bg-clip-text text-transparent">SmartRoute</h1>
          <span className="text-xs text-slate-400 font-medium">Logistics AI Optimizer</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                isActive 
                  ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-500/20' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-300'
              }`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* User Section & Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-brand-500 to-brand-300 flex items-center justify-center font-bold text-white text-sm shadow-md">
            {user?.name.split(' ').map(n => n[0]).join('') || 'AD'}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-bold truncate text-slate-200">{user?.name || 'Administrator'}</h4>
            <p className="text-xs text-slate-400 truncate">{user?.email || 'admin@delivery.com'}</p>
          </div>
        </div>
        
        {/* Developer Button */}
        <a
          href="https://vedaai-ankit.vercel.app/about"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-700 hover:border-brand-500 hover:bg-brand-500/10 text-slate-300 hover:text-brand-400 transition-all duration-200 text-xs font-bold"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Developer Profile</span>
        </a>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-700 hover:border-red-500 hover:bg-red-500/10 text-slate-300 hover:text-red-400 transition-all duration-200 text-xs font-bold"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
