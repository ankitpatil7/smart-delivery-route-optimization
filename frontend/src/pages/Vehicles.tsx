import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ShieldAlert, CheckCircle, Flame, Eye, X } from 'lucide-react';
import api from '../utils/api';

interface Vehicle {
  id: number;
  vehicle_number: string;
  capacity: number;
  fuel_efficiency: number;
  status: string;
  driver?: {
    id: number;
    name: string;
    phone: string;
  };
}

const Vehicles: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [number, setNumber] = useState<string>('');
  const [capacity, setCapacity] = useState<string>('');
  const [fuelEff, setFuelEff] = useState<string>('');
  const [status, setStatus] = useState<string>('Available');

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!number || !capacity || !fuelEff) {
      setErrorMsg("All parameters are required.");
      return;
    }

    try {
      await api.post('/vehicles', {
        vehicle_number: number,
        capacity: parseFloat(capacity),
        fuel_efficiency: parseFloat(fuelEff),
        status
      });

      // Clear & Close
      setNumber('');
      setCapacity('');
      setFuelEff('');
      setStatus('Available');
      setShowAddModal(false);
      fetchVehicles();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to create vehicle entry.");
    }
  };

  const handleDeleteVehicle = async (id: number) => {
    if (!confirm("Remove this vehicle from the fleet registry?")) return;
    try {
      await api.delete(`/vehicles/${id}`);
      fetchVehicles();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-6 select-none transition-colors duration-200">
      
      {/* Header action bar */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Fleet Registry</h3>
          <span className="text-xs text-slate-400 font-semibold">{vehicles.length} Total Vehicles</span>
        </div>
        
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-500/25 transition-all"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Vehicle</span>
        </button>
      </div>

      {/* Grid listing */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
            <span className="font-bold text-xs">Loading Fleet...</span>
          </div>
        ) : vehicles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Vehicle Number</th>
                  <th className="py-3 px-4">Payload Capacity</th>
                  <th className="py-3 px-4">Fuel Efficiency</th>
                  <th className="py-3 px-4">Assigned Driver</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Flame className="h-4 w-4 text-brand-500" />
                      <span>{v.vehicle_number}</span>
                    </td>
                    <td className="py-3.5 px-4">{v.capacity} kg</td>
                    <td className="py-3.5 px-4">{v.fuel_efficiency} km/L</td>
                    <td className="py-3.5 px-4 font-bold">
                      {v.driver ? (
                        <span className="text-slate-800 dark:text-slate-200">
                          {v.driver.name} <i className="text-[10px] text-slate-400 font-normal">({v.driver.phone})</i>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] inline-flex items-center gap-1.5 ${
                        v.status === 'Available'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : v.status === 'In Transit'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          v.status === 'Available' ? 'bg-green-500' : v.status === 'In Transit' ? 'bg-blue-500' : 'bg-red-500'
                        }`}></span>
                        <span>{v.status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteVehicle(v.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                        title="Delete vehicle"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2">
            <ShieldAlert className="h-10 w-10 text-slate-350" />
            <span className="font-bold text-sm">No vehicles registered.</span>
          </div>
        )}
      </div>

      {/* Modal: ADD VEHICLE ENTRY */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative flex flex-col gap-5">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl"
            >
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Register New Vehicle</h3>
            
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold">
                <span>{errorMsg}</span>
              </div>
            )}
            
            <form onSubmit={handleCreateVehicle} className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Vehicle Plate / Number</label>
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="e.g. NY-DEL-999"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Capacity Weight (kg)</label>
                <input
                  type="number"
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Fuel Efficiency (km/L)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={fuelEff}
                  onChange={(e) => setFuelEff(e.target.value)}
                  placeholder="e.g. 12.5"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Initial Availability Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-bold shadow-lg"
              >
                Register Vehicle
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
