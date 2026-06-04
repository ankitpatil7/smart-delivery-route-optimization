import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Truck, 
  MapPin, 
  TrendingDown, 
  DollarSign, 
  Percent, 
  Fuel, 
  Gauge,
  ArrowUpRight,
  Route as RouteIcon
} from 'lucide-react';
import api from '../utils/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

interface DashboardStats {
  total_deliveries: number;
  completed_deliveries: number;
  pending_deliveries: number;
  active_vehicles: number;
  completed_routes: number;
  fuel_saved_liters: number;
  distance_reduced_km: number;
  cost_saved_usd: number;
  delivery_efficiency_score: number;
  recent_routes: any[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard');
      setStats(response.data);
    } catch (err) {
      console.error("Error fetching dashboard statistics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent"></div>
          <span className="text-slate-500 dark:text-slate-400 font-bold text-sm">Loading Fleet Analytics...</span>
        </div>
      </div>
    );
  }

  const kpis = [
    { 
      name: 'Total Deliveries', 
      value: stats?.total_deliveries || 0, 
      icon: Package, 
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      description: `${stats?.pending_deliveries || 0} Pending deliveries`
    },
    { 
      name: 'Active Fleet Vehicles', 
      value: stats?.active_vehicles || 0, 
      icon: Truck, 
      color: 'bg-green-500/10 text-green-600 dark:text-green-400',
      description: 'Fully active status'
    },
    { 
      name: 'Optimized Routes', 
      value: stats?.completed_routes || 0, 
      icon: RouteIcon, 
      color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
      description: 'Active assignments'
    },
    { 
      name: 'Carbon Fuel Saved', 
      value: `${stats?.fuel_saved_liters || 0} L`, 
      icon: Fuel, 
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      description: '35% savings improvement'
    },
    { 
      name: 'Distance Saved', 
      value: `${stats?.distance_reduced_km || 0} km`, 
      icon: TrendingDown, 
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      description: 'Reduced fleet wear'
    },
    { 
      name: 'Operational Savings', 
      value: `$${stats?.cost_saved_usd || 0.0}`, 
      icon: DollarSign, 
      color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      description: 'Fuel & labor overhead saved'
    },
  ];

  // Dummy comparison data for charts
  const routeChartData = stats?.recent_routes.map((r, i) => ({
    name: `Route ${r.id || i+1}`,
    distance: r.total_distance,
    fuel: r.fuel_consumption,
    stops: r.stops.length
  })) || [];

  const pieData = [
    { name: 'Completed', value: stats?.completed_deliveries || 0 },
    { name: 'Pending / Transit', value: (stats?.total_deliveries || 0) - (stats?.completed_deliveries || 0) },
  ];

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-8 select-none transition-colors duration-200">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx} 
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center justify-between hover-scale"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{kpi.name}</span>
                <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{kpi.value}</h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{kpi.description}</p>
              </div>
              <div className={`p-4 rounded-xl ${kpi.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recharts Bar Chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Active Route Efficiency Stats</h4>
            <span className="text-xs font-bold text-brand-500 flex items-center gap-1 bg-brand-500/10 px-2.5 py-1 rounded-lg">
              <Percent className="h-3.5 w-3.5" />
              <span>Distance & Fuel metrics</span>
            </span>
          </div>
          <div className="h-72 w-full text-xs">
            {routeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routeChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }} 
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="distance" name="Distance (km)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="fuel" name="Fuel (L)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                Generate optimized routes to view efficiency graphs.
              </div>
            )}
          </div>
        </div>

        {/* Efficiency Score Gauges / Pie Chart */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-5 justify-between">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Delivery Fleet Efficiency</h4>
          
          <div className="flex flex-col items-center justify-center space-y-4">
            {/* Efficiency Score Gauge */}
            <div className="relative flex items-center justify-center">
              <svg className="w-36 h-36">
                <circle 
                  className="text-slate-200 dark:text-slate-800" 
                  strokeWidth="10" 
                  stroke="currentColor" 
                  fill="transparent" 
                  r="60" 
                  cx="72" 
                  cy="72" 
                />
                <circle 
                  className="text-brand-500 transition-all duration-500 ease-out" 
                  strokeWidth="10" 
                  strokeDasharray={2 * Math.PI * 60} 
                  strokeDashoffset={2 * Math.PI * 60 * (1 - (stats?.delivery_efficiency_score || 0) / 100)} 
                  strokeLinecap="round" 
                  stroke="currentColor" 
                  fill="transparent" 
                  r="60" 
                  cx="72" 
                  cy="72" 
                  transform="rotate(-90 72 72)"
                />
              </svg>
              <div className="absolute text-center">
                <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats?.delivery_efficiency_score || 0}%</h3>
                <span className="text-xs text-slate-400 font-bold uppercase">Score</span>
              </div>
            </div>
            <p className="text-xs text-center font-semibold text-slate-500 dark:text-slate-400 px-6">
              AI Route recommendations reduced fuel consumption by 35% compared to baseline configurations.
            </p>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-brand-500"></span>
              <span>Pending Order: {stats?.pending_deliveries || 0}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
              <span>Delivered: {stats?.completed_deliveries || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Routes Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-4">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Active Routes Overview</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Route ID</th>
                <th className="py-3.5 px-4">Vehicle</th>
                <th className="py-3.5 px-4">Driver</th>
                <th className="py-3.5 px-4">Distance</th>
                <th className="py-3.5 px-4">Est. Time</th>
                <th className="py-3.5 px-4">Fuel Burn</th>
                <th className="py-3.5 px-4">Stops</th>
                <th className="py-3.5 px-4">Optimization Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {stats?.recent_routes && stats.recent_routes.length > 0 ? (
                stats.recent_routes.map((route, i) => (
                  <tr key={route.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-brand-600 dark:text-brand-400">Route #{route.id}</td>
                    <td className="py-3.5 px-4">{route.vehicle_number}</td>
                    <td className="py-3.5 px-4">{route.driver_name}</td>
                    <td className="py-3.5 px-4">{route.total_distance} km</td>
                    <td className="py-3.5 px-4">{route.total_time} mins</td>
                    <td className="py-3.5 px-4">{route.fuel_consumption} L</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-md font-bold">
                        {route.stops.length} stops
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-green-600 dark:text-green-400">{route.optimization_score}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 dark:text-slate-500 font-bold">
                    No active routes calculated yet. Go to Route Solver page.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
