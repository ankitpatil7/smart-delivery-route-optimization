import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Map as MapIcon, 
  Settings2, 
  Clock, 
  Info, 
  AlertTriangle,
  Route as RouteIcon,
  Sparkles,
  Compass,
  ArrowRight,
  TrendingDown,
  Activity
} from 'lucide-react';
import api from '../utils/api';
import MapComponent from '../components/MapComponent';

interface Delivery {
  id: number;
  customer_name: string;
  address: string;
  latitude: number;
  longitude: number;
  priority: string;
  delivery_window: string;
  status: string;
}

interface Vehicle {
  id: number;
  vehicle_number: string;
  capacity: number;
  status: string;
}

interface Route {
  id: number;
  vehicle_id: number;
  vehicle_number: string;
  driver_name: string;
  total_distance: number;
  total_time: number;
  fuel_consumption: number;
  optimization_score: number;
  route_path: { lat: number; lng: number }[];
  stops: any[];
}

const RouteOptimization: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [optimizing, setOptimizing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Settings
  const [algorithm, setAlgorithm] = useState<string>('ortools');
  const [activeRouteId, setActiveRouteId] = useState<number | null>(null);
  
  // Depot settings
  const [depot, setDepot] = useState<{ lat: number; lng: number }>({ lat: 40.7128, lng: -74.0060 });

  const fetchData = async () => {
    try {
      const delivResp = await api.get('/deliveries');
      const vehResp = await api.get('/vehicles');
      const routeResp = await api.get('/dashboard'); // Fetch recent/saved routes
      
      setDeliveries(delivResp.data);
      // Only keep Available vehicles for optimizer selection
      setVehicles(vehResp.data.filter((v: any) => v.status === 'Available'));
      setRoutes(routeResp.data.recent_routes || []);
      
      // Load current settings depot
      const settingsResp = await api.get('/settings');
      setDepot({ lat: settingsResp.data.depot_lat, lng: settingsResp.data.depot_lng });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOptimize = async () => {
    setOptimizing(true);
    setErrorMsg(null);
    try {
      const response = await api.post('/optimize-route', { algorithm });
      setRoutes(response.data);
      setActiveRouteId(null);
      // Re-fetch deliveries to update statuses
      const delivResp = await api.get('/deliveries');
      setDeliveries(delivResp.data);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Optimization failed. Check vehicles and pending locations.");
    } finally {
      setOptimizing(false);
    }
  };

  const pendingCount = deliveries.filter(d => d.status === 'Pending').length;

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row overflow-hidden select-none transition-colors duration-200">
      
      {/* Control Panel: Left */}
      <div className="w-full lg:w-[420px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full shadow-md z-10 shrink-0">
        
        {/* Header Config */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Optimization Engine</h3>
            <span className="bg-brand-500/10 text-brand-500 text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              <span>AI Optimizer</span>
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Algorithm selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Routing Algorithm</label>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                onClick={() => setAlgorithm('ortools')}
                className={`py-2 px-3 rounded-xl border transition-all ${
                  algorithm === 'ortools' 
                    ? 'border-brand-500 bg-brand-500/5 text-brand-600 dark:text-brand-400' 
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                Google OR-Tools
              </button>
              <button
                onClick={() => setAlgorithm('genetic')}
                className={`py-2 px-3 rounded-xl border transition-all ${
                  algorithm === 'genetic' 
                    ? 'border-brand-500 bg-brand-500/5 text-brand-600 dark:text-brand-400' 
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                Genetic VRP
              </button>
            </div>
          </div>

          {/* Statistics summary */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 text-xs font-bold">
            <div className="space-y-1">
              <span className="text-slate-400 uppercase text-[9px] tracking-wide">Pending Stops</span>
              <span className="text-xl font-extrabold text-slate-800 dark:text-white block">{pendingCount} locations</span>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 uppercase text-[9px] tracking-wide">Available Fleet</span>
              <span className="text-xl font-extrabold text-slate-800 dark:text-white block">{vehicles.length} vehicles</span>
            </div>
          </div>

          <button
            onClick={handleOptimize}
            disabled={optimizing || pendingCount === 0 || vehicles.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-500/25 transition-all"
          >
            {optimizing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Solving Routing Equations...</span>
              </>
            ) : (
              <>
                <Play className="h-4.5 w-4.5" />
                <span>Optimize Routes</span>
              </>
            )}
          </button>
        </div>

        {/* Calculated Routes List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Calculated Assignments ({routes.length})</h4>
          
          {routes.length > 0 ? (
            <div className="space-y-3">
              {routes.map((route, idx) => {
                const isActive = activeRouteId === route.id;
                return (
                  <div
                    key={route.id || idx}
                    onClick={() => setActiveRouteId(isActive ? null : route.id)}
                    className={`p-4 border rounded-2xl cursor-pointer hover-scale ${
                      isActive 
                        ? 'border-brand-500 bg-brand-500/5' 
                        : 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2.5">
                      <div className="space-y-0.5">
                        <span className="font-extrabold text-xs text-slate-800 dark:text-white block">
                          Vehicle: {route.vehicle_number}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold block">
                          Driver: {route.driver_name}
                        </span>
                      </div>
                      <span className="bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded-md font-bold text-[9px]">
                        {route.stops.length} stops
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                      <div className="space-y-0.5">
                        <span className="block text-[8px] uppercase tracking-wider text-slate-400">Distance</span>
                        <span className="font-extrabold text-slate-700 dark:text-slate-350">{route.total_distance} km</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="block text-[8px] uppercase tracking-wider text-slate-400">Est. Duration</span>
                        <span className="font-extrabold text-slate-700 dark:text-slate-350">{route.total_time} mins</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="block text-[8px] uppercase tracking-wider text-slate-400">Fuel Burn</span>
                        <span className="font-extrabold text-slate-700 dark:text-slate-350">{route.fuel_consumption} L</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-center gap-2">
              <Compass className="h-10 w-10 text-slate-300" />
              <p className="font-bold text-xs">No active optimization solutions loaded.</p>
              <span className="text-[10px]">Select constraints and click "Optimize Routes".</span>
            </div>
          )}
        </div>
      </div>

      {/* Map: Right */}
      <div className="flex-1 h-full min-h-[400px] relative p-6 bg-slate-50 dark:bg-slate-950">
        <MapComponent
          depotLat={depot.lat}
          depotLng={depot.lng}
          deliveries={deliveries}
          routes={routes}
          activeRouteId={activeRouteId}
        />
      </div>
    </div>
  );
};

export default RouteOptimization;
