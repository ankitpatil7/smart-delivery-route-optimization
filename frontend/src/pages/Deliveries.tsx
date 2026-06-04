import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Upload, 
  Trash2, 
  Edit3, 
  Search, 
  MapPin, 
  Clock, 
  AlertTriangle,
  X,
  FileSpreadsheet
} from 'lucide-react';
import api from '../utils/api';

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

const Deliveries: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Modals status
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Add Form parameters
  const [name, setName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  const [priority, setPriority] = useState<string>('Medium');
  const [windowStr, setWindowStr] = useState<string>('09:00-12:00');
  
  // CSV upload file
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const fetchDeliveries = async () => {
    try {
      const response = await api.get('/deliveries');
      setDeliveries(response.data);
    } catch (err) {
      console.error("Error fetching deliveries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleRandomCoordinates = () => {
    // Generate within Manhattan box
    const minLat = 40.705;
    const maxLat = 40.775;
    const minLng = -74.015;
    const maxLng = -73.975;
    
    const randomLat = (Math.random() * (maxLat - minLat) + minLat).toFixed(4);
    const randomLng = (Math.random() * (maxLng - minLng) + minLng).toFixed(4);
    
    setLat(randomLat);
    setLng(randomLng);
  };

  const handleAddDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    
    if (!name || !address || !lat || !lng) {
      setErrorMsg("All fields are required.");
      return;
    }
    
    try {
      await api.post('/deliveries', {
        customer_name: name,
        address,
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        priority,
        delivery_window: windowStr
      });
      
      // Reset & Refresh
      setName('');
      setAddress('');
      setLat('');
      setLng('');
      setPriority('Medium');
      setWindowStr('09:00-12:00');
      setShowAddModal(false);
      fetchDeliveries();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to create delivery location");
    }
  };

  const handleDeleteDelivery = async (id: number) => {
    if (!confirm("Are you sure you want to remove this delivery point?")) return;
    try {
      await api.delete(`/deliveries/${id}`);
      fetchDeliveries();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCsvUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setErrorMsg(null);
    
    const formData = new FormData();
    formData.append('file', csvFile);
    
    try {
      await api.post('/deliveries/bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setCsvFile(null);
      setShowUploadModal(false);
      fetchDeliveries();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "CSV parse error. Ensure columns match customer_name, address, latitude, longitude, priority, delivery_window.");
    }
  };

  const filteredDeliveries = deliveries.filter(d => 
    d.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 overflow-y-auto space-y-6 select-none transition-colors duration-200">
      
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search deliveries or addresses..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500 font-semibold"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
          >
            <Upload className="h-4 w-4" />
            <span>CSV Upload</span>
          </button>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-500/25 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Add Delivery</span>
          </button>
        </div>
      </div>

      {/* Main List Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
            <span className="font-bold text-xs">Loading addresses...</span>
          </div>
        ) : filteredDeliveries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Coordinates</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Time Window</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {filteredDeliveries.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{delivery.customer_name}</td>
                    <td className="py-3.5 px-4">{delivery.address}</td>
                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      {delivery.latitude.toFixed(4)}, {delivery.longitude.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        delivery.priority === 'High' 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : delivery.priority === 'Medium'
                          ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {delivery.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{delivery.delivery_window}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                        delivery.status === 'Delivered' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : delivery.status === 'Assigned'
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {delivery.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteDelivery(delivery.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                        title="Delete Location"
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
            <MapPin className="h-10 w-10 text-slate-300" />
            <span className="font-bold text-sm">No delivery points match your query.</span>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD DELIVERY LOCATION */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative flex flex-col gap-5">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl"
            >
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Add Delivery Location</h3>
            
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            
            <form onSubmit={handleAddDelivery} className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Customer Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Gotham Bookstore"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 dark:text-slate-400">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 56 Fifth Avenue, NY"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-500 dark:text-slate-400">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="40.7128"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 dark:text-slate-400">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="-74.0060"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRandomCoordinates}
                  className="py-1 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-[10px]"
                >
                  Generate Manhattan coordinates
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-500 dark:text-slate-400">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 dark:text-slate-400">Delivery Window</label>
                  <select
                    value={windowStr}
                    onChange={(e) => setWindowStr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="09:00-12:00">Morning (09:00 - 12:00)</option>
                    <option value="12:00-15:00">Midday (12:00 - 15:00)</option>
                    <option value="14:00-17:00">Afternoon (14:00 - 17:00)</option>
                    <option value="09:00-17:00">Full Shift (09:00 - 17:00)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-bold shadow-lg"
              >
                Create Delivery Stop
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CSV UPLOAD PANEL */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative flex flex-col gap-5">
            <button 
              onClick={() => setShowUploadModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl"
            >
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-brand-500" />
              <span>Bulk CSV Upload</span>
            </h3>
            
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            
            <form onSubmit={handleCsvUpload} className="space-y-5 text-xs font-bold">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-3">
                <Upload className="h-8 w-8 text-slate-400" />
                <div className="space-y-1">
                  <span className="text-slate-800 dark:text-slate-200 font-bold block">
                    {csvFile ? csvFile.name : 'Select CSV file'}
                  </span>
                  <span className="text-slate-400">File should be smaller than 5MB</span>
                </div>
                <input
                  type="file"
                  accept=".csv"
                  required
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="csv-file-picker"
                />
                <label 
                  htmlFor="csv-file-picker"
                  className="cursor-pointer py-1.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg"
                >
                  Choose File
                </label>
              </div>

              {/* Specifications instructions */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-100 dark:border-slate-800 rounded-xl font-medium text-[10px] text-slate-500 dark:text-slate-400 space-y-2">
                <span className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-450 block">CSV File Format Requirements:</span>
                <p>The CSV header columns must exactly include:</p>
                <code className="block bg-white dark:bg-slate-900 border p-1.5 rounded-lg border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white font-mono text-[9px]">
                  customer_name, address, latitude, longitude, priority, delivery_window
                </code>
              </div>

              <button
                type="submit"
                disabled={!csvFile}
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold shadow-lg"
              >
                Import Locations
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deliveries;
