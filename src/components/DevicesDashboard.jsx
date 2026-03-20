import { useState, useEffect } from 'react';
import { Plus, Server, ArrowRight } from 'lucide-react';

export default function DevicesDashboard() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ device_name: '', model_no: '', location: '' });

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/devices/');
      const responseBody = await res.json();
      const data = responseBody.data || responseBody;
      setDevices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch devices:', err);
      // Remove fallback mock data
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await fetch('/devices/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      setModalOpen(false);
      setFormData({ device_name: '', model_no: '', location: '' });
      fetchDevices();
    } catch (err) {
      console.error('Failed to create device:', err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-text mb-2">IoT Devices</h2>
          <p className="text-text/60">Manage all registered connected devices in the network.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center justify-center gap-2">
          <Plus size={18} /> Register Device
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
             <div key={i} className="card animate-pulse h-48 bg-primary/80 border border-secondary/50"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map(dev => (
            <div key={dev.device_id} className="card group hover:border-cta/50 border border-secondary/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cta/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex items-start justify-between mb-5 relative z-10">
                <div className="p-3 bg-secondary/80 rounded-xl text-cta group-hover:bg-cta/10 transition-colors">
                  <Server size={22} />
                </div>
                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full flex items-center gap-1.5 border ${
                  dev.is_active 
                    ? 'bg-cta/10 text-cta border-cta/20 shadow-[0_0_10px_rgba(34,197,94,0.2)]' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${dev.is_active ? 'bg-cta' : 'bg-red-400'}`}></span>
                  {dev.is_active ? 'Online' : 'Offline'}
                </span>
              </div>
              
              <h3 className="text-xl font-semibold mb-1 relative z-10 text-text group-hover:text-cta transition-colors">{dev.device_name}</h3>
              <p className="text-sm text-text/50 mb-6 relative z-10">{dev.location || 'Location Not Set'}</p>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-secondary/50 relative z-10">
                <span className="text-xs font-mono text-text/40 bg-background/50 px-2 py-1 rounded">ID: {dev.device_id}</span>
                <button className="text-cta text-sm font-medium flex items-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  Manage <ArrowRight size={16} className="ml-1" />
                </button>
              </div>
            </div>
          ))}
          {devices.length === 0 && (
             <div className="col-span-full border-2 border-dashed border-secondary/50 rounded-xl p-12 text-center flex flex-col items-center">
                <Server size={48} className="text-secondary/50 mb-4 drop-shadow-md" />
                <h3 className="text-xl font-medium text-text mb-2">No Devices Found</h3>
                <p className="text-text/60 mb-6">You haven't registered any IoT devices yet.</p>
                <button onClick={() => setModalOpen(true)} className="btn-secondary flex items-center gap-2 text-text">
                  <Plus size={18} /> Register First Device
                </button>
             </div>
          )}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay animate-in fade-in duration-200" onClick={() => setModalOpen(false)}>
          <div className="modal animate-in slide-in-from-bottom-4 duration-300" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-2 text-text">Register IoT Device</h3>
            <p className="text-text/60 mb-6 text-sm">Add a new sensor or monitor device to the network.</p>
            
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text/80">Device Name <span className="text-red-400">*</span></label>
                <input required className="input w-full focus:ring-2 focus:ring-cta/20" value={formData.device_name} onChange={e => setFormData({...formData, device_name: e.target.value})} placeholder="e.g. DHT-Node-01"/>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text/80">Model Number</label>
                <input className="input w-full" value={formData.model_no} onChange={e => setFormData({...formData, model_no: e.target.value})} placeholder="e.g. DHT22"/>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text/80">Location</label>
                <input className="input w-full" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Server Room Rack A"/>
              </div>
              
              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-secondary/50">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary px-5 py-2 hover:bg-text/5 text-text">Cancel</button>
                <button type="submit" className="btn-primary px-6 py-2 shadow-lg shadow-cta/20">Create Device</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
