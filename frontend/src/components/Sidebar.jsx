import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  LayoutDashboard, 
  Map, 
  BarChart3, 
  AlertTriangle, 
  Users, 
  Settings as SettingsIcon, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Bot
} from 'lucide-react';

export default function Sidebar() {
  const { theme, activeTab, setActiveTab, user, logout } = useStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'map', label: 'Map & AI Hub', icon: <Map size={20} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
    { id: 'incidents', label: 'Incident Reports', icon: <AlertTriangle size={20} /> },
    { id: 'authorities', label: user?.role === 'authority' ? 'Resolve Center' : 'Authorities', icon: <Users size={20} /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon size={20} /> },
  ];

  return (
    <aside className={`h-screen sticky top-0 flex flex-col border-r transition-all duration-300 z-30 ${
      isCollapsed ? 'w-20' : 'w-64'
    } ${
      theme === 'dark'
        ? 'bg-dark-sidebar border-dark-border text-white'
        : 'bg-white border-light-border text-light-text'
    }`}>
      {/* Brand Header */}
      <div className="p-4 border-b border-dark-border/10 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-tr from-emerald-500 to-green-600 rounded-lg text-white">
              <Shield size={16} />
            </div>
            <span className="font-bold text-sm tracking-wide">
              ROADWATCH <span className="text-emerald-500">2.0</span>
            </span>
          </div>
        )}
        {isCollapsed && (
          <div className="mx-auto p-1.5 bg-gradient-to-tr from-emerald-500 to-green-600 rounded-lg text-white">
            <Shield size={16} />
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1.5 rounded-lg border hidden md:block transition-all hover:bg-dark-border/20 ${
            theme === 'dark' ? 'border-dark-border' : 'border-light-border'
          }`}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* User profile details snippet */}
      <div className="p-4 border-b border-dark-border/10">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-500 shrink-0 shadow-sm">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h4 className="text-sm font-semibold truncate leading-tight">{user?.full_name || 'Guest User'}</h4>
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-full">
                {user?.role || 'User'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3.5 px-3 py-3 rounded-xl text-sm font-medium transition-all group relative ${
                isActive
                  ? theme === 'dark'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-glow'
                    : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-semibold'
                  : theme === 'dark'
                    ? 'text-dark-textMuted border border-transparent hover:bg-dark-card hover:text-white'
                    : 'text-light-textMuted border border-transparent hover:bg-light-bg hover:text-light-text'
              } ${isCollapsed ? 'justify-center' : ''}`}
            >
              <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-emerald-500' : ''}`}>
                {item.icon}
              </span>
              
              {!isCollapsed && <span>{item.label}</span>}
              
              {/* Tooltip on collapse */}
              {isCollapsed && (
                <div className={`absolute left-full ml-4 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all delay-100 shadow-premium ${
                  theme === 'dark' ? 'bg-dark-card border border-dark-border text-white' : 'bg-white border border-light-border text-light-text'
                }`}>
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer controls (Logout) */}
      <div className="p-3 border-t border-dark-border/10">
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-xl text-sm font-semibold transition-all text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
          {isCollapsed && (
            <div className={`absolute left-full ml-4 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all delay-100 shadow-premium bg-red-500/10 border border-red-500/20 text-red-500`}>
              Logout
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
