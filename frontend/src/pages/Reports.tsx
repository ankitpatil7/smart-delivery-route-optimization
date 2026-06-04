import React, { useState, useEffect } from 'react';
import { 
  FileDown, 
  Table, 
  FileJson, 
  TrendingDown, 
  DollarSign, 
  ShieldAlert, 
  Route as RouteIcon,
  CheckCircle2,
  ListCollapse
} from 'lucide-react';
import api from '../utils/api';

interface Route {
  id: number;
  vehicle_id: number;
  vehicle_number: string;
  driver_name: string;
  total_distance: number;
  total_time: number;
  fuel_consumption: number;
  optimization_score: number;
  stops: any[];
}

const Reports: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [exporting, setExporting] = useState<string | null>(null);

  const fetchRoutes = async () => {
    try {
      const response = await api.get('/dashboard');
      setRoutes(response.data.recent_routes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const downloadFile = async (format: string) => {
    setExporting(format);
    try {
      const response = await api.get(`/reports/${format}`, {
        responseType: format === 'csv' ? 'blob' : 'json'
      });

      let blob;
      let filename = `route_report_${new Date().toISOString().slice(0, 10)}`;
      
      if (format === 'csv') {
        blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
        filename += '.csv';
      } else {
        const jsonStr = JSON.stringify(response.data, null, 2);
        blob = new Blob([jsonStr], { type: 'application/json' });
        filename += '.json';
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-6 select-none transition-colors duration-200">
      
      {/* Action Header Card */}
      <div className="bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Report Center</h3>
          <p className="text-xs text-slate-400 font-semibold">Generate and export optimized route logs, efficiency indexes, and cost structures.</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto text-xs font-bold">
          <button
            onClick={() => downloadFile('csv')}
            disabled={exporting !== null || routes.length === 0}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-850 dark:text-white rounded-xl border border-slate-250 dark:border-slate-800 transition-all"
          >
            <Table className="h-4 w-4 text-emerald-500" />
            <span>{exporting === 'csv' ? 'Exporting...' : 'Export CSV'}</span>
          </button>
          
          <button
            onClick={() => downloadFile('json')}
            disabled={exporting !== null || routes.length === 0}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-850 dark:text-white rounded-xl border border-slate-250 dark:border-slate-800 transition-all"
          >
            <FileJson className="h-4 w-4 text-brand-500" />
            <span>{exporting === 'json' ? 'Exporting...' : 'Export JSON'}</span>
          </button>
        </div>
      </div>

      {/* Overview Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-slate-450 uppercase tracking-wider">Report Telemetry Preview</h4>
        
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
            <span className="font-bold text-xs">Assembling preview metrics...</span>
          </div>
        ) : routes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Route ID</th>
                  <th className="py-3 px-4">Vehicle Number</th>
                  <th className="py-3 px-4">Driver Name</th>
                  <th className="py-3 px-4">Distance</th>
                  <th className="py-3 px-4">Time Duration</th>
                  <th className="py-3 px-4">Fuel Burn</th>
                  <th className="py-3 px-4">Completed Stops</th>
                  <th className="py-3 px-4">Efficiency Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {routes.map((route, i) => (
                  <tr key={route.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-brand-600 dark:text-brand-400">Route #{route.id}</td>
                    <td className="py-3.5 px-4 font-bold">{route.vehicle_number}</td>
                    <td className="py-3.5 px-4">{route.driver_name}</td>
                    <td className="py-3.5 px-4">{route.total_distance} km</td>
                    <td className="py-3.5 px-4">{route.total_time} mins</td>
                    <td className="py-3.5 px-4">{route.fuel_consumption} L</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 font-bold px-2 py-0.5 rounded-md">
                        {route.stops.length} locations
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-green-600 dark:text-green-400">{route.optimization_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2">
            <ShieldAlert className="h-10 w-10 text-slate-350" />
            <span className="font-bold text-sm">No routing solutions calculated yet.</span>
          </div>
        )}
      </div>

      {/* Download summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-bold text-xs">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 dark:text-white">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <h4 className="text-sm font-extrabold">CSV Export specifications</h4>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
            Exports a flat spreadsheet format with keys matching Route ID, Fleet plate, driver mappings, calculated distance segments, fuel burns, and optimization indexing weights.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 dark:text-white">
            <CheckCircle2 className="h-5 w-5 text-brand-500" />
            <h4 className="text-sm font-extrabold">JSON Export specifications</h4>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
            Exports a detailed nested JSON configuration tree including exact coordinate path indexes, Leaflet segment trace arrays, and customer details sequence trees.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
