import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  MapPin, 
  DollarSign, 
  Fuel, 
  Warehouse, 
  Save, 
  CheckCircle2, 
  AlertTriangle,
  HelpCircle
} from 'lucide-react';
import api from '../utils/api';

const Settings: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Settings states
  const [lat, setLat] = useState<string>('40.7128');
  const [lng, setLng] = useState<string>('-74.0060');
  const [fuelCost, setFuelCost] = useState<string>('1.20');
  const [driverWage, setDriverWage] = useState<string>('20.00');

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings');
      setLat(response.data.depot_lat.toString());
      setLng(response.data.depot_lng.toString());
      setFuelCost(response.data.fuel_cost_per_liter.toString());
      setDriverWage(response.data.driver_wage_per_hour.toString());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setErrorMsg(null);

    try {
      await api.post('/settings', {
        depot_lat: parseFloat(lat),
        depot_lng: parseFloat(lng),
        fuel_cost_per_liter: parseFloat(fuelCost),
        driver_wage_per_hour: parseFloat(driverWage)
      });
      setSuccess(true);
      // Auto-hide alert after 3s
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to update configurations.");
    } finally {
      setSaving(false);
    }
  };

  const setCenterManhattan = () => {
    setLat('40.7128');
    setLng('-74.0060');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent"></div>
          <span className="text-slate-500 dark:text-slate-400 font-bold text-sm">Loading config parameters...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-6 select-none transition-colors duration-200">
      
      {/* Alert overlays */}
      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="h-5 w-5" />
          <span>Platform configurations saved successfully. Route optimization cost bases updated.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <AlertTriangle className="h-5 w-5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Card 1: Depot Configurations */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Warehouse className="h-5 w-5 text-brand-500" />
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">Depot Coordinates Configuration</h4>
          </div>

          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
            All delivery vehicles originate from and return to this central warehouse coordinates location. Modifying these bounds shifts the mapping optimization calculations center.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-bold">
            <div className="space-y-1">
              <label className="text-slate-500 dark:text-slate-400">Depot Center Latitude</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="40.7128"
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 dark:text-slate-400">Depot Center Longitude</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="-74.0060"
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={setCenterManhattan}
              className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-[10px] font-bold"
            >
              Reset to Manhattan Center
            </button>
          </div>
        </div>

        {/* Card 2: Cost bases config */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <DollarSign className="h-5 w-5 text-brand-500" />
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">Operational Cost Models</h4>
            </div>

            <div className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Fuel Cost per Liter ($)</label>
                <div className="relative">
                  <Fuel className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    placeholder="1.20"
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Driver Hourly Wage ($/hr)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    step="0.50"
                    required
                    value={driverWage}
                    onChange={(e) => setDriverWage(e.target.value)}
                    placeholder="20.00"
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-500/25 transition-all mt-4"
          >
            <Save className="h-4.5 w-4.5" />
            <span>{saving ? 'Updating...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>
      
      {/* Help card */}
      <div className="p-5 bg-slate-900 border border-slate-800 text-white rounded-2xl shadow-md flex gap-4 font-semibold text-xs leading-relaxed">
        <HelpCircle className="h-6 w-6 text-brand-400 shrink-0" />
        <div className="space-y-1">
          <span className="font-extrabold text-slate-200 text-sm">System parameters explanation</span>
          <p className="text-[10px] text-slate-400 font-medium">
            The cost variables determine estimated operational overhead savings values displayed on the platform dashboard. The fuel metrics are computed as: <code>(Route distance / fuel_efficiency) * fuel_cost</code>. Labor metrics correspond to route durations multiplied by driver hourly wages.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
