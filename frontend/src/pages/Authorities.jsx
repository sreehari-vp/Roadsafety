import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { ShieldCheck, Mail, Phone, Clock, AlertOctagon, CheckCircle2, MessageSquare, Save } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

export default function Authorities() {
  const { theme, user, complaints, updateComplaint, token } = useStore();
  const [updatingId, setUpdatingId] = useState(null);
  const [status, setStatus] = useState('YELLOW');
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Mock data for authorities list (shown to regular USERS)
  const mockAuthorities = [
    {
      name: "Dr. K. Vijayakumar, IAS",
      dept: "Chennai Smart City Commissioner",
      phone: "+91 94440 12345",
      email: "commissioner@chennaismartcity.org",
      available: "AVAILABLE",
      gradient: "from-emerald-500/20 to-teal-500/5"
    },
    {
      name: "Er. S. Murugesan, M.E.",
      dept: "Chief Engineer (Roads & Bridges)",
      phone: "+91 94450 54321",
      email: "chiefengineer@chennaicorporation.gov.in",
      available: "ON FIELD INSP",
      gradient: "from-blue-500/20 to-indigo-500/5"
    },
    {
      name: "Mrs. A. Anuradha, IAS",
      dept: "Velachery Municipality Zonal Officer",
      phone: "+91 94440 98765",
      email: "zone13.chennai@gov.in",
      available: "AVAILABLE",
      gradient: "from-purple-500/20 to-pink-500/5"
    }
  ];

  const handleUpdateStatus = async (e, id) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg("A brief inspection comment is required.");
      return;
    }

    try {
      const response = await axios.patch(`${API_BASE_URL}/api/complaints/${id}/status`, {
        status: status,
        comment: comment
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Update in Zustand state immediately
      updateComplaint(response.data);
      setUpdatingId(null);
      setComment('');
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || "Failed to update complaint status.");
    }
  };

  // If user is AUTHORITY, render COMPLAINT MANAGEMENT Panel
  if (user?.role === 'authority') {
    return (
      <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-emerald-500">Complaint Resolution Center</h1>
          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
            Review community issues, dispatch inspectors, update statuses, and log repairs in real-time.
          </p>
        </div>

        {/* Complaints list for review */}
        <div className="flex flex-col gap-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400">Awaiting Disposition</h3>
          
          {complaints.length === 0 ? (
            <div className="text-slate-500 italic text-sm">No complaints logged in Velachery database yet.</div>
          ) : (
            complaints.map((item) => (
              <div key={item.id} className={`p-6 rounded-2xl border flex flex-col gap-4 transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-dark-card border-dark-border text-white glass-panel'
                  : 'bg-white border-light-border text-light-text shadow-premium-light'
              }`}>
                {/* Upper block */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-extrabold text-sm">{item.title}</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                        {item.complaint_type}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-400">📍 Location: {item.road_name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">Current status:</span>
                    {item.status === 'RED' && <span className="bg-red-500/10 border border-red-500/25 text-red-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Raised (RED)</span>}
                    {item.status === 'YELLOW' && <span className="bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Under Process (YELLOW)</span>}
                    {item.status === 'GREEN' && <span className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Resolved (GREEN)</span>}
                  </div>
                </div>

                {item.description && (
                  <p className="text-xs text-slate-400 leading-relaxed font-medium bg-dark-bg/60 p-3 rounded-lg border border-dark-border/20 italic">
                    "{item.description}"
                  </p>
                )}

                {/* Edit controller toggler */}
                {updatingId !== item.id ? (
                  <div className="flex justify-end gap-2 border-t border-dark-border/10 pt-3">
                    <button
                      onClick={() => { setUpdatingId(item.id); setStatus(item.status); }}
                      className="px-4 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-600 rounded-lg text-white shadow-glow transition-all"
                    >
                      Update Disposition Status
                    </button>
                  </div>
                ) : (
                  <form onSubmit={(e) => handleUpdateStatus(e, item.id)} className="border-t border-dark-border/10 pt-4 flex flex-col gap-3 animate-slideInDown">
                    {errorMsg && <span className="text-xs font-bold text-red-500">{errorMsg}</span>}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Status */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-slate-400">Disposition</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                          className={`px-3 py-2 rounded-lg border text-xs font-bold ${
                            theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-800'
                          }`}
                        >
                          <option value="RED">Raised (RED)</option>
                          <option value="YELLOW">In Inspection (YELLOW)</option>
                          <option value="GREEN">Resolved & Cleared (GREEN)</option>
                        </select>
                      </div>

                      {/* Comment */}
                      <div className="sm:col-span-2 flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-slate-400">Inspection & Resolution Logs</label>
                        <input
                          type="text"
                          placeholder="e.g. Dispatched pothole patching machine. Complete."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-800'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => { setUpdatingId(null); setErrorMsg(''); }}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-semibold hover:bg-dark-border/20 ${
                          theme === 'dark' ? 'border-dark-border text-white' : 'border-light-border text-slate-700'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-white font-bold text-xs shadow-glow flex items-center gap-1.5"
                      >
                        <Save size={13} />
                        Save Logs
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Otherwise, render regular USER's CITIZEN view: Authorities list cards
  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Municipal Authorities</h1>
        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
          Contact official municipality commissioners, chiefs, and zonal engineers directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockAuthorities.map((a, i) => (
          <div key={i} className={`p-6 rounded-2xl border flex flex-col gap-5 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-premium ${
            theme === 'dark'
              ? 'bg-dark-card border-dark-border text-white glass-panel'
              : 'bg-white border-light-border text-light-text shadow-premium-light'
          }`}>
            {/* Header info */}
            <div className="flex flex-col gap-1 pb-4 border-b border-dark-border/10">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <ShieldCheck size={20} />
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 tracking-wider">
                  {a.available}
                </span>
              </div>
              <h3 className="font-extrabold text-sm tracking-tight">{a.name}</h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{a.dept}</span>
            </div>

            {/* Contacts */}
            <div className="flex flex-col gap-3 text-[11px] font-medium text-slate-300">
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-emerald-500" />
                <span>{a.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={13} className="text-emerald-500" />
                <span className="truncate">{a.email}</span>
              </div>
            </div>

            {/* Button */}
            <button className="w-full mt-2 py-2.5 rounded-xl border border-emerald-500/30 hover:bg-emerald-500 hover:text-white text-emerald-400 font-bold text-xs tracking-wide transition-all shadow-glow flex items-center justify-center gap-2">
              <MessageSquare size={13} />
              DISPATCH OFFICIAL ALERT
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
