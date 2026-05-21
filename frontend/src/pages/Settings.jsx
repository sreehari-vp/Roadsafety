import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Settings as SettingsIcon, Sun, Moon, ToggleLeft, ToggleRight, Radio, Server, Database, Activity } from 'lucide-react';

export default function Settings() {
  const { theme, toggleTheme, user } = useStore();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">System Settings</h1>
        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
          Configure theme properties, messaging telemetry, and diagnostic variables.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left col: Preferences config */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Preferences Card */}
          <div className={`p-6 rounded-2xl border ${
            theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
          }`}>
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-6">User Preferences</h3>
            
            {/* Theme Toggle option */}
            <div className="flex items-center justify-between py-3 border-b border-dark-border/10">
              <div className="flex flex-col">
                <span className="text-xs font-bold">Application Visual Theme</span>
                <span className="text-[10px] text-slate-500 font-semibold mt-0.5">Toggle between dark and light layout colors.</span>
              </div>
              
              <button
                onClick={toggleTheme}
                className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all ${
                  theme === 'dark' 
                    ? 'border-dark-border bg-dark-bg text-yellow-400' 
                    : 'border-light-border bg-slate-50 text-indigo-600'
                }`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun size={15} />
                    <span className="text-xs font-extrabold">DARK MODE</span>
                  </>
                ) : (
                  <>
                    <Moon size={15} />
                    <span className="text-xs font-extrabold">LIGHT MODE</span>
                  </>
                )}
              </button>
            </div>

            {/* Email notification toggle */}
            <div className="flex items-center justify-between py-3 border-b border-dark-border/10">
              <div className="flex flex-col">
                <span className="text-xs font-bold">Dispatch Email Alerts</span>
                <span className="text-[10px] text-slate-500 font-semibold mt-0.5">Receive immediate contractor assignments via email.</span>
              </div>
              <button 
                onClick={() => setEmailAlerts(!emailAlerts)}
                className="text-emerald-500 hover:text-emerald-600 transition-colors"
              >
                {emailAlerts ? <ToggleRight size={38} className="fill-current text-emerald-500" /> : <ToggleLeft size={38} className="text-slate-400" />}
              </button>
            </div>

            {/* SMS notification toggle */}
            <div className="flex items-center justify-between py-3">
              <div className="flex flex-col">
                <span className="text-xs font-bold">SMS Incident Broadcast</span>
                <span className="text-[10px] text-slate-500 font-semibold mt-0.5">Receive hazard dispatch timeline log SMS warnings.</span>
              </div>
              <button 
                onClick={() => setSmsAlerts(!smsAlerts)}
                className="text-emerald-500 hover:text-emerald-600 transition-colors"
              >
                {smsAlerts ? <ToggleRight size={38} className="fill-current text-emerald-500" /> : <ToggleLeft size={38} className="text-slate-400" />}
              </button>
            </div>

          </div>
        </div>

        {/* Right col: Diagnostics info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className={`p-6 rounded-2xl border ${
            theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
          }`}>
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-6">System Health node</h3>

            <div className="flex flex-col gap-4">
              
              {/* API Diagnostics */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Server size={16} className="text-emerald-500" />
                  <span className="text-xs font-semibold">FastAPI Gateway</span>
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 tracking-wider">
                  ACTIVE
                </span>
              </div>

              {/* DB Diagnostics */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database size={16} className="text-emerald-500" />
                  <span className="text-xs font-semibold">PostgreSQL Server</span>
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 tracking-wider">
                  CONNECTED
                </span>
              </div>

              {/* WS Diagnostics */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Activity size={16} className="text-emerald-500" />
                  <span className="text-xs font-semibold">WebSocket Telemetry</span>
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 tracking-wider animate-pulse">
                  SYNC ACTIVE
                </span>
              </div>

              {/* Core AI engine */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Radio size={16} className="text-emerald-500" />
                  <span className="text-xs font-semibold">Google Gemini Pro</span>
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 tracking-wider">
                  READY
                </span>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
