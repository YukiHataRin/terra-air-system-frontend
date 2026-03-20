import { useState, useEffect } from 'react';
import { CloudSun, MapPin, Navigation, Loader2, Thermometer, Droplets, Wind, Search, Map } from 'lucide-react';

export default function WeatherStations() {
  const [stations, setStations] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  
  const [loading, setLoading] = useState(true);
  
  const [selectedStation, setSelectedStation] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  useEffect(() => {
    fetchCities();
    fetchStations();
  }, []);

  const fetchCities = async () => {
    try {
      const res = await fetch('/api/weather/cities');
      if (!res.ok) throw new Error('Failed to fetch cities');
      const responseBody = await res.json();
      const data = responseBody.data || responseBody;
      setCities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch cities:', err);
    }
  };

  const fetchStations = async (city = '') => {
    setLoading(true);
    try {
      const endpoint = city ? `/api/weather/stations/${encodeURIComponent(city)}` : '/api/stations';
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Failed to fetch stations');
      const responseBody = await res.json();
      const data = responseBody.data || responseBody;
      
      const stationList = Array.isArray(data) ? data : [];
      setStations(city ? stationList : stationList.slice(0, 99)); 
    } catch (err) {
      console.error('Failed to fetch stations:', err);
      setStations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCityChange = (e) => {
    const city = e.target.value;
    setSelectedCity(city);
    fetchStations(city);
  };

  const handleViewData = async (station) => {
    setSelectedStation(station);
    setLoadingWeather(true);
    setWeatherData(null);
    try {
      const res = await fetch(`/api/weather/${station.stationId || station.station_id}`);
      if (!res.ok) throw new Error('Failed to fetch weather data');
      const responseBody = await res.json();
      const data = responseBody.data || responseBody;
      setWeatherData(data);
    } catch (err) {
      console.error('Failed to fetch weather details:', err);
    } finally {
      setLoadingWeather(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                <CloudSun size={24} />
            </div>
            <div>
            <h2 className="text-3xl font-bold tracking-tight text-text mb-1">Weather Stations</h2>
            <p className="text-text/60">CWA meteorological stations monitoring.</p>
            </div>
        </div>
        
        {/* City Filter */}
        <div className="flex items-center gap-2 bg-primary p-2 border border-secondary/50 rounded-lg shadow-sm">
            <Map size={18} className="text-text/50 ml-2" />
            <select 
                value={selectedCity} 
                onChange={handleCityChange}
                className="bg-transparent text-text border-none focus:ring-0 text-sm font-medium focus:outline-none py-1 pr-6 cursor-pointer"
            >
                <option value="">All Regions (Top 99)</option>
                {cities.map((city, idx) => (
                    <option key={idx} value={city}>{city}</option>
                ))}
            </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
             <div key={i} className="card animate-pulse h-32 bg-primary border border-secondary/50"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stations.map(station => (
            <div key={station.stationId || station.station_id} className="card group hover:border-blue-500/30 border border-secondary/30 relative overflow-hidden flex flex-col justify-between p-5">
              
              <div className="flex items-start justify-between mb-3 relative z-10">
                <div className="flex items-center gap-2">
                    <MapPin size={18} className="text-blue-500/70" />
                    <h3 className="text-lg font-bold text-text group-hover:text-blue-500 transition-colors line-clamp-1 truncate">{station.stationName || station.name}</h3>
                </div>
              </div>
              
              <div className="flex items-center text-sm font-medium text-text/60 mb-5 relative z-10">
                <span className="bg-secondary/50 px-2 py-0.5 rounded text-xs mr-2 border border-secondary/50">{station.city || 'Taiwan'}</span>
                {station.stationType && <span className="opacity-70 text-xs">{station.stationType}</span>}
              </div>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-secondary/50 relative z-10">
                <span className="text-xs font-mono text-blue-500/60 bg-blue-500/5 px-2 py-1 rounded border border-blue-500/10">#{station.stationId || station.station_id}</span>
                <button onClick={() => handleViewData(station)} className="text-blue-500 text-sm font-semibold flex items-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 cursor-pointer">
                  View Data
                </button>
              </div>
            </div>
          ))}
          {stations.length === 0 && (
             <div className="col-span-full border-2 border-dashed border-secondary/50 rounded-xl p-12 text-center flex flex-col items-center">
                <CloudSun size={48} className="text-secondary/50 mb-4 drop-shadow-md" />
                <h3 className="text-xl font-medium text-text mb-2">No Stations Found</h3>
                <p className="text-text/60 mb-6">Could not fetch stations for this region.</p>
             </div>
          )}
        </div>
      )}

      {/* Weather Modal */}
      {selectedStation && (
        <div className="modal-overlay animate-in fade-in duration-200" onClick={() => setSelectedStation(null)}>
          <div className="modal animate-in slide-in-from-bottom-4 duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-text mb-1">{selectedStation.stationName || selectedStation.name}</h3>
                    <p className="text-text/50 text-sm font-medium">
                        <span className="bg-secondary/80 px-2 py-0.5 rounded mr-2 border border-secondary/50">{selectedStation.city || 'Taiwan'}</span>
                        ID: {selectedStation.stationId || selectedStation.station_id}
                    </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                    <CloudSun size={28} className="opacity-90" />
                </div>
            </div>

            {loadingWeather ? (
                <div className="py-16 flex flex-col items-center justify-center text-text/50">
                    <Loader2 size={36} className="animate-spin mb-4 text-blue-500" />
                    <p className="font-medium">Fetching real-time CWA data...</p>
                </div>
            ) : weatherData ? (
                <div className="space-y-4">
                    <div className="p-4 bg-background rounded-xl border border-secondary/50 flex items-center justify-between shadow-sm">
                        <span className="text-text/60 font-medium">Weather Condition</span>
                        <span className="text-lg font-bold text-text">
                            {weatherData.Weather || weatherData.weather || weatherData.WeatherElement?.Weather || 'N/A'}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-background rounded-xl border border-secondary/50 flex flex-col gap-2 shadow-sm">
                            <span className="text-text/60 text-sm font-medium flex items-center gap-1.5"><Thermometer size={16} className="text-orange-400"/> Temp</span>
                            <span className="text-2xl font-bold text-text">
                                {weatherData.AirTemperature || weatherData.temperature || weatherData.WeatherElement?.AirTemperature || '--'}<span className="text-sm text-text/50 ml-1">°C</span>
                            </span>
                        </div>
                        <div className="p-4 bg-background rounded-xl border border-secondary/50 flex flex-col gap-2 shadow-sm">
                            <span className="text-text/60 text-sm font-medium flex items-center gap-1.5"><Droplets size={16} className="text-blue-400"/> Humidity</span>
                            <span className="text-2xl font-bold text-text">
                                {weatherData.RelativeHumidity || weatherData.humidity || weatherData.WeatherElement?.RelativeHumidity || '--'}<span className="text-sm text-text/50 ml-1">%</span>
                            </span>
                        </div>
                        <div className="col-span-2 p-4 bg-background rounded-xl border border-secondary/50 flex items-center justify-between shadow-sm">
                            <span className="text-text/60 text-sm font-medium flex items-center gap-1.5"><Wind size={16}/> Wind Speed</span>
                            <span className="font-bold text-text text-lg">
                                {weatherData.WindSpeed || weatherData.wind_speed || weatherData.WeatherElement?.WindSpeed || '--'} <span className="text-sm font-normal text-text/50">m/s</span>
                            </span>
                        </div>
                    </div>
                    <div className="text-xs text-text/40 text-center mt-6">
                        Data from CWA • Observation Time: {weatherData.ObservationTime || weatherData.ObsTime?.DateTime || new Date().toLocaleString()}
                    </div>
                </div>
            ) : (
                <div className="py-12 text-center flex flex-col items-center">
                    <CloudSun size={48} className="text-red-400/50 mb-4" />
                    <h3 className="text-lg font-bold text-text/80">API Error</h3>
                    <p className="text-text/50">Failed to load weather data.</p>
                </div>
            )}
            
            <div className="flex justify-end mt-8 pt-4 border-t border-secondary/50">
              <button type="button" onClick={() => setSelectedStation(null)} className="btn-secondary px-8 py-2.5 text-text">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
