import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { AlertCircle, BarChart3, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

export default function Analytics() {
  const { theme } = useStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Harmonious theme colors
  const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
  const SEVERITY_COLORS = {
    'LOW': '#3B82F6',
    'MEDIUM': '#F59E0B',
    'HIGH': '#F97316',
    'CRITICAL': '#EF4444'
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/analytics`);
        setData(response.data);
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Pre-fill mock data for charts if API returned empty
  const defaultData = data || {
    total_complaints: 7,
    solved_complaints: 2,
    pending_complaints: 5,
    dangerous_roads: [
      { name: 'Velachery Main Road', value: 2 },
      { name: 'Taramani Link Road', value: 1 },
      { name: 'Vijaya Nagar Road', value: 1 },
      { name: 'Dhandeeswaram Road', value: 1 },
      { name: 'Rajalakshmi Nagar Road', value: 1 }
    ],
    by_type: [
      { name: 'Pothole', value: 2 },
      { name: 'Water logging', value: 1 },
      { name: 'Garbage', value: 1 },
      { name: 'Broken street light', value: 1 },
      { name: 'Traffic issue', value: 1 },
      { name: 'Accident risk', value: 1 }
    ],
    by_severity: [
      { name: 'LOW', value: 1 },
      { name: 'MEDIUM', value: 2 },
      { name: 'HIGH', value: 3 },
      { name: 'CRITICAL', value: 1 }
    ],
    by_status: [
      { name: 'Raised', value: 3 },
      { name: 'Under Process', value: 2 },
      { name: 'Completed', value: 2 }
    ],
    monthly_trend: [
      { month: 'Jan', complaints: 12 },
      { month: 'Feb', complaints: 19 },
      { month: 'Mar', complaints: 32 },
      { month: 'Apr', complaints: 24 },
      { month: 'May', complaints: 40 }
    ]
  };

  const statCards = [
    { title: "Total Incidents", value: defaultData.total_complaints, icon: <AlertCircle className="text-emerald-500" />, desc: "Reported citywide" },
    { title: "Under Process", value: defaultData.pending_complaints - (defaultData.total_complaints - defaultData.solved_complaints - defaultData.pending_complaints || 0), icon: <Clock className="text-amber-500" />, desc: "Assigned & active" },
    { title: "Resolved Cases", value: defaultData.solved_complaints, icon: <CheckCircle className="text-emerald-500" />, desc: "Verified & completed" },
    { title: "Resolution Rate", value: `${Math.round((defaultData.solved_complaints / (defaultData.total_complaints || 1)) * 100)}%`, icon: <BarChart3 className="text-blue-500" />, desc: "Authority efficiency" },
  ];

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Analytics Dashboard</h1>
        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
          Real-time smart city telemetry & municipal compliance reports.
        </p>
      </div>

      {/* Grid of counter cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c, i) => (
          <div key={i} className={`p-5 rounded-2xl border transition-all duration-300 ${
            theme === 'dark'
              ? 'bg-dark-card border-dark-border text-white glass-panel'
              : 'bg-white border-light-border text-light-text shadow-premium-light'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-bold uppercase tracking-wider ${
                theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'
              }`}>{c.title}</span>
              <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-dark-bg' : 'bg-slate-50'}`}>
                {c.icon}
              </div>
            </div>
            <div className="text-2xl font-extrabold tracking-tight mb-1">{c.value}</div>
            <span className="text-[10px] text-emerald-500 font-bold tracking-wide uppercase">{c.desc}</span>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Dangerous Roads (Bar Chart) */}
        <div className={`p-6 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-6">Dangerous Corridors (Incident count)</h3>
          <div className="h-80 w-full font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={defaultData.dangerous_roads}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#30363D' : '#E5E7EB'} />
                <XAxis dataKey="name" stroke="#8B949E" fontSize={10} tickLine={false} />
                <YAxis stroke="#8B949E" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1C2128' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#30363D' : '#E5E7EB',
                    borderRadius: '8px',
                    color: theme === 'dark' ? '#FFFFFF' : '#1F2937'
                  }} 
                />
                <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Incidents by Category (Pie Chart) */}
        <div className={`p-6 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-6">Incidents by Category</h3>
          <div className="h-80 w-full flex items-center justify-center font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={defaultData.by_type.length ? defaultData.by_type : [{ name: 'Empty', value: 1 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {defaultData.by_type.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1C2128' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#30363D' : '#E5E7EB',
                    borderRadius: '8px'
                  }} 
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Monthly trend (Area Chart) */}
        <div className={`p-6 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-6">Monthly Incident Trends</h3>
          <div className="h-80 w-full font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={defaultData.monthly_trend}>
                <defs>
                  <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#30363D' : '#E5E7EB'} />
                <XAxis dataKey="month" stroke="#8B949E" fontSize={11} tickLine={false} />
                <YAxis stroke="#8B949E" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1C2128' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#30363D' : '#E5E7EB',
                    borderRadius: '8px'
                  }}
                />
                <Area type="monotone" dataKey="complaints" stroke="#10B981" fillOpacity={1} fill="url(#colorComplaints)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Severity Distribution (Doughnut Chart) */}
        <div className={`p-6 rounded-2xl border ${
          theme === 'dark' ? 'bg-dark-card border-dark-border glass-panel' : 'bg-white border-light-border shadow-premium-light'
        }`}>
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-6">Severity Matrix Distribution</h3>
          <div className="h-80 w-full flex items-center justify-center font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={defaultData.by_severity}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={100}
                  paddingAngle={0}
                  dataKey="value"
                >
                  {defaultData.by_severity.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1C2128' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#30363D' : '#E5E7EB',
                    borderRadius: '8px'
                  }} 
                />
                <Legend iconType="rect" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
