import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Eye, X, UserCheck } from 'lucide-react';
import api from '../utils/api';

interface Vehicle {
  id: number;
  vehicle_number: string;
}

interface Driver {
  id: number;
  name: string;
  phone: string;
  vehicle_id: number | null;
  vehicle_number: string | null;
}

const Drivers: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [vehicleId, setVehicleId] = useState<string>('');

  const fetchData = async () => {
    try {
      const drvResp = await api.get('/drivers');
      const vehResp = await api.get('/vehicles');
      setDrivers(drvResp.data);
      // Only show vehicles that don't have driver assigned (or are assigned to no one)
      setVehicles(vehResp.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name || !phone) {
      setErrorMsg("Name and Phone number are required.");
      return;
    }

    try {
      await api.post('/drivers', {
        name,
        phone,
        vehicle_id: vehicleId ? parseInt(vehicleId) : null
      });

      // Clear & Close
      setName('');
      setPhone('');
      setVehicleId('');
      setShowAddModal(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to create driver entry.");
    }
  };

  const handleDeleteDriver = async (id: number) => {
    if (!confirm("Remove this driver from the registry?")) return;
    try {
      await api.delete(`/drivers/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-6 select-none transition-colors duration-200">
      
      {/* Header action bar */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Driver Registry</h3>
          <span className="text-xs text-slate-400 font-semibold">{drivers.length} Registered Drivers</span>
        </div>
        
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-500/25 transition-all"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Driver</span>
        </button>
      </div>

      {/* Grid listing */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
            <span className="font-bold text-xs">Loading Registry...</span>
          </div>
        ) : drivers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Driver Name</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Assigned Vehicle</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <UserCheck className="h-4.5 w-4.5 text-brand-500" />
                      <span>{d.name}</span>
                    </td>
                    <td className="py-3.5 px-4">{d.phone}</td>
                    <td className="py-3.5 px-4">
                      {d.vehicle_number ? (
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-850 dark:text-slate-200 font-bold px-2 py-0.5 rounded-md">
                          {d.vehicle_number}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteDriver(d.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                        title="Delete driver"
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
            <UserCheck className="h-10 w-10 text-slate-350" />
            <span className="font-bold text-sm">No drivers registered.</span>
          </div>
        )}
      </div>

      {/* Modal: ADD DRIVER ENTRY */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative flex flex-col gap-5">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl"
            >
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Register New Driver</h3>
            
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold">
                <span>{errorMsg}</span>
              </div>
            )}
            
            <form onSubmit={handleCreateDriver} className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Driver Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Miller"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Mobile Phone Number</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 019-2222"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Assign Vehicle (Optional)</label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="">-- No vehicle assignment --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.vehicle_number}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-bold shadow-lg"
              >
                Register Driver
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drivers;
