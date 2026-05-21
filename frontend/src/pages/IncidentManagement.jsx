import React, { useState } from 'react';
import './index.css';
import { useStore } from '../store/useStore';
import { Search, Filter, ChevronDown, ChevronUp, MapPin, AlertCircle, Calendar, Bot, ClipboardList } from 'lucide-react';

export default function IncidentManagement() {
  const { theme, complaints } = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedRow, setExpandedRow] = useState(null);

  // Filters logic
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.road_name.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'ALL' || c.complaint_type === typeFilter;
    const matchesSeverity = severityFilter === 'ALL' || c.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    
    return matchesSearch && matchesType && matchesSeverity && matchesStatus;
  });

  const toggleExpandRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const getStatusBadge = (status) => {
    if (status === 'RED') return <span className="bg-red-500/10 border border-red-500/25 text-red-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Raised</span>;
    if (status === 'YELLOW') return <span className="bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Under Process</span>;
    return <span className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Resolved</span>;
  };

  const getSeverityBadge = (sev) => {
    const sevMap = {
      'LOW': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
      'MEDIUM': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      'HIGH': 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
      'CRITICAL': 'bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse'
    };
    return <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${sevMap[sev] || sevMap['MEDIUM']}`}>{sev}</span>;
  };

  const uniqueTypes = ['ALL', 'Pothole', 'Water logging', 'Garbage', 'Traffic issue', 'Broken street light', 'Accident risk'];
  const uniqueSeverities = ['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const uniqueStatuses = ['ALL', 'RED', 'YELLOW', 'GREEN'];

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Incident Reports</h1>
        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
          Search, audit, and inspect all logged community issues.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className={`p-4 rounded-2xl border flex flex-wrap gap-4 items-center justify-between ${
        theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
      }`}>
        <div className="flex-1 min-w-[240px] relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by title or road name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
              theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
            }`}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Category */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400">Type</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold ${
                theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-700'
              }`}
            >
              {uniqueTypes.map((t) => <option key={t} value={t}>{t === 'ALL' ? 'All Types' : t}</option>)}
            </select>
          </div>

          {/* Severity */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400">Severity</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold ${
                theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-700'
              }`}
            >
              {uniqueSeverities.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All Severities' : s}</option>)}
            </select>
          </div>

          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold ${
                theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-700'
              }`}
            >
              {uniqueStatuses.map((st) => <option key={st} value={st}>{st === 'ALL' ? 'All Status' : st === 'RED' ? 'Raised' : st === 'YELLOW' ? 'Working' : 'Resolved'}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className={`border rounded-2xl overflow-hidden shadow-sm ${
        theme === 'dark' ? 'bg-dark-card border-dark-border text-white glass-panel' : 'bg-white border-light-border text-light-text'
      }`}>
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {/* Scrollable table wrapper */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs font-medium">
            <thead>
              <tr className={`border-b text-[10px] uppercase tracking-wider font-extrabold ${
                theme === 'dark' ? 'border-dark-border text-slate-400 bg-dark-sidebar/40' : 'border-light-border text-slate-500 bg-slate-50'
              }`}>
                <th className="py-4 px-5">Incident</th>
                <th className="py-4 px-5">Location</th>
                <th className="py-4 px-5">Type</th>
                <th className="py-4 px-5">Severity</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5">Date Logged</th>
                <th className="py-4 px-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/10">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center font-bold text-slate-400 italic">No incidents matching the filter configuration.</td>
                </tr>
              ) : (
                filteredComplaints.map((item) => {
                  const isExpanded = expandedRow === item.id;
                  return (
                    <React.Fragment key={item.id}>
                      <tr 
                        onClick={() => toggleExpandRow(item.id)}
                        className={`cursor-pointer transition-colors ${
                          theme === 'dark' ? 'hover:bg-dark-sidebar/30' : 'hover:bg-slate-50'
                        } ${isExpanded ? theme === 'dark' ? 'bg-dark-sidebar/20' : 'bg-slate-50/70' : ''}`}
                      >
                        <td className="py-3.5 px-5 font-bold">{item.title}</td>
                        <td className="py-3.5 px-5 font-semibold text-emerald-400">📍 {item.road_name}</td>
                        <td className="py-3.5 px-5 font-bold flex items-center gap-1.5 mt-1.5"><AlertCircle size={13} className="text-slate-400" />{item.complaint_type}</td>
                        <td className="py-3.5 px-5">{getSeverityBadge(item.severity)}</td>
                        <td className="py-3.5 px-5">{getStatusBadge(item.status)}</td>
                        <td className="py-3.5 px-5 font-semibold text-slate-400">{new Date(item.created_at).toLocaleDateString()}</td>
                        <td className="py-3.5 px-5 text-center">
                          <button className={`p-1.5 rounded-lg border hover:bg-emerald-500/10 hover:text-emerald-500 transition-all ${
                            theme === 'dark' ? 'border-dark-border' : 'border-light-border'
                          }`}>
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable row detail */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={7} className={`py-6 px-8 border-t border-b ${
                            theme === 'dark' ? 'bg-dark-bg/40 border-dark-border/40' : 'bg-slate-50/40 border-light-border/40'
                          }`}>
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                              {/* Left detail description */}
                              <div className="md:col-span-7 flex flex-col gap-4">
                                <div>
                                  <h4 className="font-extrabold text-sm mb-2 flex items-center gap-2 text-slate-400 uppercase tracking-wider"><ClipboardList size={15} className="text-emerald-500" /> Citizen Description</h4>
                                  <p className="text-xs leading-relaxed font-medium bg-dark-bg/60 p-4 rounded-xl border border-dark-border/10 italic text-slate-300">
                                    "{item.description || 'No descriptive text provided.'}"
                                  </p>
                                </div>

                                {item.ai_summary && (
                                  <div>
                                    <h4 className="font-extrabold text-sm mb-2 flex items-center gap-2 text-emerald-400 uppercase tracking-wider"><Bot size={15} /> AI Diagnosis Log</h4>
                                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-xs text-emerald-300 font-semibold leading-relaxed">
                                      "{item.ai_summary}"
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Right interactive status timeline logs */}
                              <div className="md:col-span-5 flex flex-col">
                                <h4 className="font-extrabold text-sm mb-4 text-slate-400 uppercase tracking-wider flex items-center gap-2"><MapPin size={15} className="text-emerald-500" /> Resolution Timeline Logs</h4>
                                <div className="border-l border-emerald-500/30 pl-4 flex flex-col gap-4 relative">
                                  {item.timeline_logs && item.timeline_logs.length > 0 ? (
                                    item.timeline_logs.map((log) => (
                                      <div key={log.id} className="relative">
                                        {/* Dot */}
                                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-dark-bg" />
                                        
                                        <div className="flex flex-col gap-1">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="font-extrabold text-emerald-500 text-[11px] uppercase tracking-wider">{log.status === 'RED' ? 'RAISED' : log.status === 'YELLOW' ? 'UNDER INSPECTION' : 'RESOLVED'}</span>
                                            <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1"><Calendar size={11} />{new Date(log.created_at).toLocaleDateString()}</span>
                                          </div>
                                          <p className="text-xs text-slate-300 font-medium">"{log.comment}"</p>
                                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Authorized by: {log.author_name}</span>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-slate-500 italic text-xs">No historical timeline logs found.</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
          </div>
        </div>
      </div>
    
  );
}
