import React, { useState, useEffect } from 'react';
import { Sun, Moon, Wifi, Bell, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

interface NavbarProps {
  activeTab: string;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab }) => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [dbConnected, setDbConnected] = useState<boolean>(true);

  // Parse tab ID to Title
  const getTabTitle = (id: string) => {
    switch (id) {
      case 'dashboard': return 'Logistics Dashboard';
      case 'deliveries': return 'Delivery Management';
      case 'vehicles': return 'Vehicle Fleet';
      case 'drivers': return 'Driver Registry';
      case 'optimize': return 'Route Optimization Engine';
      case 'tracking': return 'Live Monitoring Simulator';
      case 'analytics': return 'Performance & AI Analytics';
      case 'reports': return 'Report Center';
      case 'settings': return 'System Settings';
      default: return 'SmartRoute Platform';
    }
  };

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Check backend health periodically
  useEffect(() => {
    const checkHealth = async () => {
      try {
        await api.get('/health');
        setDbConnected(true);
      } catch (err) {
        setDbConnected(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-8 flex items-center justify-between z-20 select-none shadow-sm transition-colors duration-200">
      {/* Title block */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white leading-tight font-sans">
          {getTabTitle(activeTab)}
        </h2>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-6">
        {/* Heartbeat connection status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <Wifi className={`h-4 w-4 ${dbConnected ? 'text-green-500 animate-pulse' : 'text-red-500'}`} />
          <span>{dbConnected ? 'API Connected' : 'Offline'}</span>
        </div>

        {/* Security badge */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400">
          <Shield className="h-4 w-4" />
          <span>{user?.role || 'Admin'} Panel</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Light/Dark Mode"
        >
          {darkMode ? <Sun className="h-5 w-5 text-yellow-500" /> : <Moon className="h-5 w-5 text-slate-600" />}
        </button>

        {/* Notifications mock */}
        <button
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-2 ring-white dark:ring-slate-900"></span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
