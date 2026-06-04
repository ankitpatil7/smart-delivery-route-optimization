import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  AlertOctagon, 
  Clock, 
  Compass, 
  Navigation,
  Info,
  Radio,
  Truck,
  Zap,
  Activity
} from 'lucide-react';
import api from '../utils/api';
import MapComponent from '../components/MapComponent';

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

const LiveTracking: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);
  
  // Simulation states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [simulatedEtaMinutes, setSimulatedEtaMinutes] = useState<number>(0);
  const [isTrafficDelay, setIsTrafficDelay] = useState<boolean>(false);
  const [aiPredictStats, setAiPredictStats] = useState<any>(null);
  const [trafficAlertMsg, setTrafficAlertMsg] = useState<string | null>(null);
  
  const [depot, setDepot] = useState<{ lat: number; lng: number }>({ lat: 40.7128, lng: -74.0060 });
  const timerRef = useRef<any | null>(null);

  const fetchData = async () => {
    try {
      const routeResp = await api.get('/dashboard');
      setRoutes(routeResp.data.recent_routes || []);
      
      const settingsResp = await api.get('/settings');
      setDepot({ lat: settingsResp.data.depot_lat, lng: settingsResp.data.depot_lng });
      
      if (routeResp.data.recent_routes && routeResp.data.recent_routes.length > 0) {
        setSelectedRouteId(routeResp.data.recent_routes[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  // Initialize simulation coordinates
  useEffect(() => {
    if (selectedRoute && selectedRoute.route_path.length > 0) {
      setCurrentStepIdx(0);
      setCurrentLocation(selectedRoute.route_path[0]);
      setSimulatedEtaMinutes(selectedRoute.total_time);
      setIsTrafficDelay(false);
      setTrafficAlertMsg(null);
      setAiPredictStats(null);
      setIsPlaying(false);
    }
  }, [selectedRouteId, selectedRoute]);

  // Simulation Player Loop
  useEffect(() => {
    if (isPlaying && selectedRoute && selectedRoute.route_path.length > 0) {
      const intervalMs = Math.max(100, 1000 / speedMultiplier);
      timerRef.current = setInterval(() => {
        setCurrentStepIdx(prevIdx => {
          const nextIdx = prevIdx + 1;
          if (nextIdx >= selectedRoute.route_path.length) {
            setIsPlaying(false);
            return prevIdx; // Completed route
          }
          
          setCurrentLocation(selectedRoute.route_path[nextIdx]);
          
          // ETA countdown progression
          setSimulatedEtaMinutes(prevEta => {
            const stepsRemaining = selectedRoute.route_path.length - nextIdx;
            const routeFraction = stepsRemaining / selectedRoute.route_path.length;
            let currentBase = selectedRoute.total_time * routeFraction;
            if (isTrafficDelay) {
              currentBase += 15; // Simulated delay minutes
            }
            return Math.round(Math.max(0, currentBase));
          });
          
          return nextIdx;
        });
      }, intervalMs);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, selectedRoute, speedMultiplier, isTrafficDelay]);

  // Simulate Traffic Congestion via ML model ETA query
  const handleTriggerTraffic = async () => {
    if (!selectedRoute) return;
    setIsTrafficDelay(true);
    setTrafficAlertMsg("Simulating localized traffic congestion. Invoking AI predictor...");
    
    try {
      // Calculate remaining distance
      const remainingSteps = selectedRoute.route_path.length - currentStepIdx;
      const fraction = remainingSteps / selectedRoute.route_path.length;
      const remainingDist = selectedRoute.total_distance * fraction;
      
      // Request machine learning prediction model
      const predResp = await api.post('/predict-eta', {
        distance: remainingDist,
        priority: 'High',
        hour: 17, // Rush hour time
        fuel_efficiency: 10.0,
        payload_weight: 150.0
      });
      
      setAiPredictStats(predResp.data);
      setSimulatedEtaMinutes(Math.round(predResp.data.predicted_time_mins));
      setTrafficAlertMsg(`AI Model triggered: predicted ETA incremented due to heavy traffic.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
    if (selectedRoute && selectedRoute.route_path.length > 0) {
      setCurrentLocation(selectedRoute.route_path[0]);
      setSimulatedEtaMinutes(selectedRoute.total_time);
    }
    setIsTrafficDelay(false);
    setTrafficAlertMsg(null);
    setAiPredictStats(null);
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row overflow-hidden select-none transition-colors duration-200">
      
      {/* Control panel: Left */}
      <div className="w-full lg:w-[420px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full shadow-md z-10 shrink-0">
        
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Live Monitoring</h3>
            <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Sim Active</span>
            </span>
          </div>

          {/* Route selector dropdown */}
          <div className="space-y-1 text-xs font-bold">
            <label className="text-slate-400 uppercase">Select Route to Simulate</label>
            <select
              value={selectedRouteId || ''}
              onChange={(e) => setSelectedRouteId(parseInt(e.target.value))}
              className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
            >
              {routes.map((r, i) => (
                <option key={r.id} value={r.id}>
                  Route #{r.id} ({r.vehicle_number} - {r.driver_name})
                </option>
              ))}
            </select>
          </div>

          {/* Player controls */}
          <div className="flex items-center justify-between gap-3 text-xs font-bold pt-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              disabled={!selectedRoute}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-white transition-all ${
                isPlaying 
                  ? 'bg-amber-500 border-amber-500 hover:bg-amber-600' 
                  : 'bg-brand-500 border-brand-500 hover:bg-brand-600'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4.5 w-4.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4.5 w-4.5" />
                  <span>Start tracking</span>
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              disabled={!selectedRoute}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl transition-all"
              title="Reset Simulation"
            >
              <RotateCcw className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Speed multiplier selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Simulation Speed</label>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-bold">
              {[1, 5, 10, 20].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setSpeedMultiplier(speed)}
                  className={`py-1 rounded-lg border text-center transition-all ${
                    speedMultiplier === speed 
                      ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400' 
                      : 'border-slate-100 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time stats panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Simulation telemetry</h4>
          
          {selectedRoute ? (
            <div className="space-y-4">
              {/* Telemetry metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 text-xs font-bold space-y-1">
                  <span className="text-slate-400 uppercase text-[8px]">Live ETA</span>
                  <div className="flex items-center gap-1 text-slate-800 dark:text-white">
                    <Clock className="h-4 w-4 text-brand-500" />
                    <span className="text-base font-extrabold">{simulatedEtaMinutes} mins</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 text-xs font-bold space-y-1">
                  <span className="text-slate-400 uppercase text-[8px]">Simulation Progress</span>
                  <div className="flex items-center gap-1 text-slate-800 dark:text-white">
                    <Compass className="h-4 w-4 text-emerald-500" />
                    <span className="text-base font-extrabold">
                      {Math.round((currentStepIdx / selectedRoute.route_path.length) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Traffic delay action button */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-xs font-bold text-white space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4.5 w-4.5 text-yellow-400 animate-bounce" />
                    <span>AI Traffic Delay Tool</span>
                  </div>
                  <span className="text-[9px] uppercase bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold">Predictive</span>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                  Trigger a simulated rush-hour delay event. This queries the backend Random Forest ETA regression predictor.
                </p>
                <button
                  onClick={handleTriggerTraffic}
                  disabled={!isPlaying}
                  className="w-full py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-slate-700 text-slate-950 text-xs font-extrabold rounded-xl transition-all"
                >
                  Inject Simulated Delay
                </button>
              </div>

              {/* ML model prediction results panel */}
              {aiPredictStats && (
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl text-[10px] font-bold space-y-2.5">
                  <span className="text-slate-400 uppercase text-[9px] block">AI Regression Model output</span>
                  
                  <div className="grid grid-cols-2 gap-2 text-slate-500 font-semibold">
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="block text-[8px] text-slate-400">Predicted Duration</span>
                      <b className="text-xs text-slate-800 dark:text-white font-extrabold">{aiPredictStats.predicted_time_mins} min</b>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="block text-[8px] text-slate-400">Heuristic Duration</span>
                      <b className="text-xs text-slate-800 dark:text-white font-extrabold">{aiPredictStats.heuristic_time_mins} min</b>
                    </div>
                  </div>

                  <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-700 dark:text-yellow-400 p-2.5 rounded-lg text-[9px] font-semibold leading-normal">
                    AI predicted a travel delay overhead of <b>{aiPredictStats.predicted_traffic_delay_mins} minutes</b> due to active congestion congestion grid indexes.
                  </div>
                </div>
              )}

              {trafficAlertMsg && !aiPredictStats && (
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-750 dark:text-yellow-400 rounded-xl text-[10px] font-semibold leading-relaxed flex gap-2">
                  <AlertOctagon className="h-4 w-4 shrink-0 text-yellow-500 animate-pulse" />
                  <span>{trafficAlertMsg}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-center gap-2">
              <Navigation className="h-10 w-10 text-slate-350" />
              <span className="font-bold text-xs">No active route selected.</span>
            </div>
          )}
        </div>
      </div>

      {/* Map display: Right */}
      <div className="flex-1 h-full min-h-[400px] relative p-6 bg-slate-50 dark:bg-slate-950">
        <MapComponent
          depotLat={depot.lat}
          depotLng={depot.lng}
          deliveries={[]}
          routes={selectedRoute ? [selectedRoute] : []}
          activeRouteId={selectedRouteId}
          highlightedCoordinates={currentLocation ? [currentLocation] : null}
        />
        
        {/* Floating marker details card */}
        {currentLocation && isPlaying && (
          <div className="absolute top-10 left-10 p-4 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-xl z-20 backdrop-blur-md flex items-center gap-3 text-xs font-bold max-w-[280px] pointer-events-none">
            <div className="bg-brand-500 p-2.5 rounded-xl text-white">
              <Truck className="h-5 w-5 simulated-vehicle-pulse" />
            </div>
            <div>
              <span className="text-slate-800 dark:text-white block font-extrabold">{selectedRoute?.vehicle_number}</span>
              <span className="text-[10px] text-slate-400 font-semibold block">Pos: {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveTracking;
