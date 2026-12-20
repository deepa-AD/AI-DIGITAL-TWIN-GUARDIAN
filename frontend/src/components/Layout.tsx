import { type ReactNode, useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  LayoutDashboard, 
  UserCheck, 
  Camera, 
  Lock, 
  FileText, 
  Globe, 
  LogOut,
  Bell,
  CheckCheck,
  Inbox,
  AlertTriangle,
  Info,
  ShieldAlert,
  Volume2,
  VolumeX,
  Menu,
  X,
  HelpCircle
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  title: string;
}

export const Layout = ({ children, activeTab, setActiveTab, title }: LayoutProps) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('guardian_sound_alerts') === 'true';
  });
  
  const { user, logout, apiFetch } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const prevUnreadCountRef = useRef<number>(0);

  // Sound alerting beep oscillator
  const triggerBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(660, audioCtx.currentTime); // Alert chime
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      
      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await apiFetch('/api/v1/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        const unreadCount = data.filter((n: any) => !n.is_read).length;
        if (unreadCount > prevUnreadCountRef.current) {
          triggerBeep();
        }
        prevUnreadCountRef.current = unreadCount;
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, [user, soundEnabled]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    localStorage.setItem('guardian_sound_alerts', String(nextVal));
    if (nextVal) {
      setTimeout(triggerBeep, 100); // Verify audio activation
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await apiFetch(`/api/v1/notifications/${id}/read`, { method: 'POST' });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        prevUnreadCountRef.current = Math.max(0, prevUnreadCountRef.current - 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await apiFetch('/api/v1/notifications/read-all', { method: 'POST' });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        prevUnreadCountRef.current = 0;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const navigation = [
    { name: 'Dashboard', key: 'dashboard', icon: LayoutDashboard },
    { name: 'Digital Twin Twin', key: 'twin', icon: UserCheck },
    { name: 'Media Scanner', key: 'scanner', icon: Camera },
    { name: 'Alert Center', key: 'alerts', icon: ShieldAlert },
    { name: 'Evidence Vault', key: 'vault', icon: Lock },
    { name: 'Cybercrime Assistant', key: 'reports', icon: FileText },
    { name: 'Threat Intelligence', key: 'threat', icon: Globe },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 font-sans text-slate-100 select-none">
      
      {/* Sidebar Navigation - Desktop */}
      <aside className="hidden lg:flex w-72 bg-slate-950/70 backdrop-blur-xl border-r border-slate-900 flex-col justify-between p-6 z-30 transition-all duration-300">
        <div>
          {/* Platform Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-sky-500/10 rounded-xl border border-sky-500/25 glowing-shield">
              <Shield className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight tracking-wider text-white">
                GUARDIAN
              </h1>
              <p className="text-[10px] text-sky-400 font-bold tracking-widest uppercase">
                AI Digital Twin
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 border ${
                    isActive 
                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/30 font-bold shadow-md shadow-sky-500/5' 
                      : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'text-sky-400 scale-105' : ''}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="border-t border-slate-900 pt-4 space-y-4">
          <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-900/60">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Secured Agent</span>
              <span className="text-xs text-slate-200 font-bold truncate max-w-[130px] mt-0.5">
                {user?.email}
              </span>
              <span className="text-[9px] text-emerald-400 font-extrabold bg-emerald-500/10 px-2 py-0.5 rounded-full w-max mt-1 tracking-wider">
                {user?.role.toUpperCase()}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-2.5 bg-slate-900/80 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded-xl border border-slate-800 hover:border-rose-500/20 transition-all duration-300"
              title="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex">
          <div className="w-72 bg-slate-950 p-6 flex flex-col justify-between border-r border-slate-900">
            <div>
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <Shield className="w-6 h-6 text-sky-400" />
                  <span className="font-extrabold text-white text-md">GUARDIAN</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => { setActiveTab(item.key); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all border ${
                        isActive 
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' 
                          : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.name}
                    </button>
                  );
                })}
              </nav>
            </div>
            
            <button
              onClick={logout}
              className="w-full py-3 bg-rose-500/10 text-rose-400 font-bold border border-rose-500/20 rounded-xl hover:bg-rose-500/20 transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Log Out
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-20 border-b border-slate-900 px-6 lg:px-8 flex items-center justify-between bg-slate-950/40 backdrop-blur-xl z-20">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 bg-slate-900 rounded-xl text-slate-400"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl lg:text-2xl font-extrabold text-white tracking-wide">{title}</h2>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest mt-0.5">Continuous identity protection online</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Status indicators - Desktop only */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest">Active Shield</span>
            </div>

            {/* Sound alarm alert Toggle */}
            <button 
              onClick={handleToggleSound}
              className="p-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800/80 text-slate-400 hover:text-white transition-all"
              title={soundEnabled ? "Disable alert sounds" : "Enable alert sounds"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            {/* Help/Welcome Onboarding re-run */}
            <button 
              onClick={() => setActiveTab('onboarding')}
              className="p-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800/80 text-slate-400 hover:text-white transition-all"
              title="Show Welcome Experience again"
            >
              <HelpCircle className="w-4 h-4 text-indigo-400" />
            </button>

            {/* Notification alert Bell */}
            <div className="relative" ref={dropdownRef}>
              <div 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800/80 text-slate-400 hover:text-white transition-all select-none"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-sky-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </div>

              {/* Dropdown panel */}
              {isOpen && (
                <div className="absolute right-0 mt-2.5 w-80 bg-slate-950/95 backdrop-blur-xl border border-slate-850 rounded-2xl shadow-xl z-50 p-4 space-y-4 max-h-[420px] overflow-hidden flex flex-col justify-between animate-fade-in">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      Notifications {unreadCount > 0 && <span className="bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full text-[9px]">{unreadCount} new</span>}
                    </span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={handleMarkAllAsRead}
                        className="text-[10px] text-slate-400 hover:text-sky-400 font-semibold flex items-center gap-1 transition-all"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    )}
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px] scrollbar-thin">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-500 text-[11px] flex flex-col items-center gap-1">
                        <Inbox className="w-6 h-6 text-slate-700 mb-1" />
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const isError = n.type === 'error';
                        const isWarning = n.type === 'warning';
                        const isSuccess = n.type === 'success';
                        
                        return (
                          <div 
                            key={n.id}
                            onClick={() => !n.is_read && handleMarkAsRead(n.id)}
                            className={`p-3 rounded-xl border transition-all text-left flex items-start gap-2.5 cursor-pointer ${
                              n.is_read 
                                ? 'bg-slate-900/40 border-slate-950/40 text-slate-500 border-transparent' 
                                : 'bg-slate-900 border-slate-850 text-slate-200 hover:border-slate-800'
                            }`}
                          >
                            <div className="mt-0.5 flex-shrink-0">
                              {isError ? (
                                <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                              ) : isWarning ? (
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                              ) : isSuccess ? (
                                <UserCheck className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Info className="w-4 h-4 text-sky-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-1">
                                <h4 className={`text-xs font-bold truncate ${n.is_read ? 'text-slate-500' : 'text-white'}`}>{n.title}</h4>
                                <span className="text-[9px] text-slate-650 font-medium shrink-0">
                                  {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className={`text-[10px] mt-0.5 leading-snug break-words ${n.is_read ? 'text-slate-500' : 'text-slate-400'}`}>
                                {n.message}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Viewport */}
        <section className="flex-1 overflow-y-auto p-6 lg:p-8 bg-slate-950/30">
          {children}
        </section>
      </main>
    </div>
  );
};
export default Layout;
