import { useState, useEffect } from 'react';
import { LayoutDashboard, Activity, CloudSun, Moon, Sun, Monitor } from 'lucide-react';
import DevicesDashboard from './components/DevicesDashboard';
import ReadingsView from './components/ReadingsView';
import WeatherStations from './components/WeatherStations';

function useTheme() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  
  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      
      // Listener for system theme changes tracking
      const listener = (e) => {
        if (localStorage.getItem('theme') === 'system') {
           root.classList.remove('light', 'dark');
           root.classList.add(e.matches ? 'dark' : 'light');
        }
      };
      
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return [theme, setTheme];
}

export default function App() {
  const [activeTab, setActiveTab] = useState('devices');
  const [theme, setTheme] = useTheme();

  const renderContent = () => {
    switch (activeTab) {
      case 'devices': return <DevicesDashboard />;
      case 'readings': return <ReadingsView />;
      case 'weather': return <WeatherStations />;
      default: return <DevicesDashboard />;
    }
  };

  const navItems = [
    { id: 'devices', label: 'IoT Devices', icon: LayoutDashboard },
    { id: 'readings', label: 'Sensor Readings', icon: Activity },
    { id: 'weather', label: 'Weather Stations', icon: CloudSun },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background text-text font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-primary border-r border-secondary/50 flex flex-col transition-colors duration-200">
        <div className="p-6">
          <h1 className="text-xl font-bold flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-cta/10 flex items-center justify-center text-cta border border-cta/20 shadow-sm">
              <Activity size={20} />
            </span>
            <span>Terra Admin</span>
          </h1>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === item.id 
                  ? 'bg-cta/10 text-cta border border-cta/20 shadow-sm' 
                  : 'text-text/70 hover:bg-secondary/50 hover:text-text border border-transparent'
              }`}
            >
              <item.icon size={18} className={activeTab === item.id ? 'text-cta' : 'opacity-70'} />
              {item.label}
            </button>
          ))}
        </nav>
        
        {/* Theme Toggles */}
        <div className="p-4 border-t border-secondary/50 mt-auto">
          <div className="p-1 bg-background rounded-lg flex items-center border border-secondary/50">
            <button
               title="Light Mode"
               onClick={() => setTheme('light')}
               className={`flex-1 flex justify-center py-2 rounded-md transition-colors ${theme === 'light' ? 'bg-primary shadow border border-secondary/50 text-cta' : 'text-text/50 hover:text-text'}`}
            >
                <Sun size={16} />
            </button>
            <button
               title="System Preference"
               onClick={() => setTheme('system')}
               className={`flex-1 flex justify-center py-2 rounded-md transition-colors ${theme === 'system' ? 'bg-primary shadow border border-secondary/50 text-cta' : 'text-text/50 hover:text-text'}`}
            >
                <Monitor size={16} />
            </button>
            <button
               title="Dark Mode"
               onClick={() => setTheme('dark')}
               className={`flex-1 flex justify-center py-2 rounded-md transition-colors ${theme === 'dark' ? 'bg-primary shadow border border-secondary/50 text-cta' : 'text-text/50 hover:text-text'}`}
            >
                <Moon size={16} />
            </button>
          </div>
          <div className="text-xs text-text/40 text-center mt-4">
            &copy; 2026 Terra IoT Monitor
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto transition-colors duration-200">
        <div className="max-w-6xl mx-auto p-8 lg:p-12">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
