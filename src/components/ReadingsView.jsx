import { useState, useEffect } from 'react';
import { Activity, Thermometer, Droplets, Wind, AlertTriangle } from 'lucide-react';

export default function ReadingsView() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReadings();
  }, []);

  const fetchReadings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/readings/');
      const responseBody = await res.json();
      const data = responseBody.data || responseBody;
      setReadings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch readings:', err);
      // Remove fallback mock data
      setReadings([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-text mb-2">Sensor Readings</h2>
        <p className="text-text/60">Real-time telemetry data across all IoT endpoints.</p>
      </div>

      <div className="card overflow-hidden bg-primary shadow-xl border border-secondary/30 p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-background/80 text-text/60 border-b border-secondary/50">
              <tr>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase">Time</th>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase">Device ID</th>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase text-right">Temp (°C)</th>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase text-right">Humidity (%)</th>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase text-right">Wind (m/s)</th>
                <th className="px-6 py-4 font-medium tracking-wider text-xs uppercase text-right">Smoke (ppm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/30 text-text">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-text/40">
                    <Activity className="animate-pulse inline-block mb-2 text-cta" size={32} />
                    <p>Loading telemetry data...</p>
                  </td>
                </tr>
              ) : readings.map(r => (
                <tr key={r.reading_id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-text/70">
                    {new Date(r.record_time).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-text">
                    <span className="bg-secondary px-2 py-1 rounded text-xs border border-secondary/50 text-text hidden sm:inline-block">#{r.device_id}</span>
                    <span className="sm:hidden text-text">#{r.device_id}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-medium">
                    <span className="flex items-center justify-end gap-1.5 text-orange-400">
                      {r.temperature?.toFixed(1) || '--'} <Thermometer size={14} className="opacity-70"/>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="flex items-center justify-end gap-1.5 text-blue-400">
                      {r.humidity?.toFixed(1) || '--'} <Droplets size={14} className="opacity-70"/>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-text/80">
                    {r.wind_speed !== null ? r.wind_speed : '--'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${r.smoke_ppm > 50 ? 'bg-red-500/20 text-red-500' : 'text-text/70'}`}>
                      {r.smoke_ppm > 50 && <AlertTriangle size={12}/>}
                      {r.smoke_ppm !== null ? r.smoke_ppm : '--'}
                    </span>
                  </td>
                </tr>
              ))}
              {readings.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-text/50">No readings available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
