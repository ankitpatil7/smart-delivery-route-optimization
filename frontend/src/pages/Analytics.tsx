import React, { useState, useEffect } from 'react';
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
  Legend,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingDown, 
  Gauge, 
  Award, 
  Compass, 
  Settings2, 
  BarChart3, 
  Workflow, 
  CheckCircle2 
} from 'lucide-react';
import api from '../utils/api';

interface AnalyticsData {
  vehicle_utilization_pct: number;
  distance_saved_pct: number;
  fuel_saved_pct: number;
  cost_reduction_pct: number;
  total_distance_km: number;
  total_fuel_liters: number;
  total_time_mins: number;
  ai_accuracy_improvement_pct: number;
  ai_time_mae_mins: number;
  ai_fuel_mae_liters: number;
  vehicle_performance_data: any[];
  priority_distribution: any[];
  traffic_forecast: any[];
}

const COLORS = ['#3b82f6', '#f59e0b', '#10b981'];

const Analytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/analytics');
      setData(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent"></div>
          <span className="text-slate-500 dark:text-slate-400 font-bold text-sm">Synthesizing telemetry data...</span>
        </div>
      </div>
    );
  }

  const cards = [
    { name: 'Vehicle Utilization', value: `${data?.vehicle_utilization_pct}%`, desc: 'Active fleet routes ratio', icon: Gauge, color: 'text-blue-500' },
    { name: 'Distance Reduced', value: `${data?.distance_saved_pct}%`, desc: 'Compared to direct routing', icon: TrendingDown, color: 'text-green-500' },
    { name: 'Fuel Burn Reduction', value: `${data?.fuel_saved_pct}%`, desc: 'Average fuel consumption saved', icon: Award, color: 'text-purple-500' },
    { name: 'Cost Optimization', value: `${data?.cost_reduction_pct}%`, desc: 'Total system overhead saved', icon: Compass, color: 'text-yellow-500' },
  ];

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-8 select-none transition-colors duration-200">
      
      {/* KPI stats grids */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4 hover-scale">
              <div className={`p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{card.name}</span>
                <h4 className="text-2xl font-extrabold text-slate-800 dark:text-white">{card.value}</h4>
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{card.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main visual graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Graph 1: Traffic delay forecast */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">AI Traffic Delay Forecast</h4>
            <span className="text-[10px] text-slate-400 font-semibold">Predicted delays in minutes based on Random Forest regressor models</span>
          </div>
          <div className="h-72 w-full text-xs">
            {data?.traffic_forecast && data.traffic_forecast.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.traffic_forecast}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="hour" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }} 
                  />
                  <Line type="monotone" dataKey="delay_mins" name="Delay (minutes)" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No predictions data available.</div>
            )}
          </div>
        </div>

        {/* Graph 2: Vehicle comparison bar */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Vehicle performance review</h4>
            <span className="text-[10px] text-slate-400 font-semibold">Distance covered vs fuel consumed per active delivery route</span>
          </div>
          <div className="h-72 w-full text-xs">
            {data?.vehicle_performance_data && data.vehicle_performance_data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.vehicle_performance_data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="vehicle_number" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }} 
                  />
                  <Legend />
                  <Bar dataKey="distance_km" name="Distance (km)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="fuel_liters" name="Fuel (Liters)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">Generate optimized routes to view metrics.</div>
            )}
          </div>
        </div>
      </div>

      {/* Prediction accuracy matrix & Priority breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* AI validation matrix */}
        <div className="lg:col-span-2 p-6 bg-slate-900 border border-slate-800 text-white rounded-2xl shadow-lg flex flex-col gap-5 justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-brand-400 font-bold">
              <Workflow className="h-4.5 w-4.5" />
              <h4 className="text-xs uppercase tracking-wider">AI model training telemetry</h4>
            </div>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              ML Regressors trained on startup over synthetic historical trip logs to construct predictive models for route segments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-slate-800 py-4 font-bold text-xs">
            <div className="space-y-1">
              <span className="text-[9px] uppercase tracking-wide text-slate-450 block">Accuracy Boost</span>
              <span className="text-xl font-extrabold text-brand-400">+{data?.ai_accuracy_improvement_pct}%</span>
              <p className="text-[9px] font-normal text-slate-500">Over linear estimates</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] uppercase tracking-wide text-slate-450 block">ETA Mean Error</span>
              <span className="text-xl font-extrabold text-emerald-400">±{data?.ai_time_mae_mins} mins</span>
              <p className="text-[9px] font-normal text-slate-500">Mean absolute error (MAE)</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] uppercase tracking-wide text-slate-450 block">Fuel Mean Error</span>
              <span className="text-xl font-extrabold text-emerald-400">±{data?.ai_fuel_mae_liters} L</span>
              <p className="text-[9px] font-normal text-slate-500">Mean absolute error (MAE)</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-450 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-brand-400" />
            <span>Random Forest & Gradient Boosting models compiled successfully. Benchmark speed processing reduced by 40%.</span>
          </div>
        </div>

        {/* Priority distribution pie chart */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col gap-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Priority Distribution</h4>
          <div className="h-48 w-full text-xs">
            {data?.priority_distribution && data.priority_distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.priority_distribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {data.priority_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }} 
                  />
                  <Legend layout="horizontal" align="center" verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No data points.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
