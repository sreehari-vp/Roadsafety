import React from 'react';
import { useStore } from '../store/useStore';
import { Sparkles, Brain, PlusCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function DashboardOverview() {
  const { theme, user, complaints, setActiveTab, setIsChatbotOpen } = useStore();

  const activeReportsCount = complaints.filter(c => c.status !== 'GREEN').length;
  const resolvedCount = complaints.filter(c => c.status === 'GREEN').length;

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
      
      {/* Welcome Banner */}
      <div className={`p-6 rounded-2xl border bg-gradient-to-r relative overflow-hidden transition-all duration-300 ${
        theme === 'dark'
          ? 'bg-dark-card border-dark-border text-white glass-panel from-emerald-500/10 to-teal-500/5'
          : 'bg-white border-light-border text-light-text shadow-premium-light from-emerald-50 to-teal-50/50'
      }`}>
        <div className="relative z-10 flex flex-col items-start max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-wider mb-4">
            <Sparkles size={11} className="fill-emerald-500" />
            <span>Interactive Control Center</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">
            Welcome back, {user?.full_name || 'Guest Citizen'}
          </h1>
          
          <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6">
            You have active administrative privileges on Velachery smart node. You can report hazards using our AI Chatbot or track pending repairs transparently.
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => setIsChatbotOpen(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-xs tracking-wide shadow-glow flex items-center gap-1.5 transition-all glow-button"
            >
              <PlusCircle size={14} />
              <span>REPORT NEW INCIDENT</span>
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold tracking-wide transition-all ${
                theme === 'dark' ? 'border-dark-border hover:bg-dark-bg text-white' : 'border-light-border hover:bg-light-bg text-light-text'
              }`}
            >
              VIEW LIVE MAP
            </button>
          </div>
        </div>
      </div>

      {/* Numerical Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Stat 1 */}
        <div className={`p-5 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <span className="text-[10px] font-bold uppercase text-slate-400">Total Logged Complaints</span>
          <div className="text-3xl font-extrabold tracking-tight text-emerald-500 mt-2 mb-1">{complaints.length}</div>
          <span className="text-[10px] text-slate-500 font-semibold uppercase">Chennai Corporation Node</span>
        </div>

        {/* Stat 2 */}
        <div className={`p-5 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <span className="text-[10px] font-bold uppercase text-slate-400">Pending Actions</span>
          <div className="text-3xl font-extrabold tracking-tight text-amber-500 mt-2 mb-1">{activeReportsCount}</div>
          <span className="text-[10px] text-slate-500 font-semibold uppercase">Assigned dispatch teams</span>
        </div>

        {/* Stat 3 */}
        <div className={`p-5 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <span className="text-[10px] font-bold uppercase text-slate-400">Resolved to Date</span>
          <div className="text-3xl font-extrabold tracking-tight text-emerald-500 mt-2 mb-1">{resolvedCount}</div>
          <span className="text-[10px] text-slate-500 font-semibold uppercase">Verified structural repairs</span>
        </div>
      </div>

      {/* Grid: Live feed & Quick Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left col: Recent Live Feed */}
        <div className={`lg:col-span-8 p-5 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-4">Live Incident Feed</h3>
          
          <div className="flex flex-col gap-3">
            {complaints.slice(0, 4).map((item) => (
              <div key={item.id} className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all hover:scale-[1.01] ${
                theme === 'dark' ? 'bg-dark-bg/60 border-dark-border/40' : 'bg-slate-50 border-light-border/40'
              }`}>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold truncate">{item.title}</span>
                  <span className="text-[10px] text-slate-400 mt-1 font-semibold">📍 {item.road_name}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-bold text-slate-400 bg-dark-bg px-2 py-0.5 rounded-lg uppercase">
                    {item.complaint_type}
                  </span>
                  {item.status === 'RED' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                  {item.status === 'YELLOW' && <span className="w-2 h-2 rounded-full bg-yellow-500" />}
                  {item.status === 'GREEN' && <span className="w-2 h-2 rounded-full bg-green-500" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right col: Smart City FAQ tips */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className={`p-5 rounded-2xl border ${
            theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
          }`}>
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-emerald-500 mb-4 flex items-center gap-2">
              <Brain size={16} /> AI Chatbot Tips
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed font-medium mb-3">
              Our natural language agent extracts road names and categories instantly. Try typing:
            </p>
            <p className="text-xs leading-relaxed italic text-emerald-400 font-semibold bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/20">
              "There's a critical pothole near Vijaya Nagar Road causing vehicle skids."
            </p>
          </div>

          <div className={`p-5 rounded-2xl border ${
            theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
          }`}>
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <ShieldCheck size={16} /> Municipal Contact
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              If there's an emergency structure collapse or severe utility leakage, directly dispatch alerts in Zonal Authorities tab.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
