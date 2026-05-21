import React, { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import Home from './pages/Home';
import Sidebar from './components/Sidebar';
import DashboardOverview from './pages/DashboardOverview';
import InteractiveMap from './components/InteractiveMap';
import Analytics from './pages/Analytics';
import IncidentManagement from './pages/IncidentManagement';
import Authorities from './pages/Authorities';
import Settings from './pages/Settings';
import Chatbot from './components/Chatbot';
import AuthPanel from './components/AuthPanel';
import { Bot, MessageSquare, Sparkles, Sun, Moon } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL, WS_BASE_URL } from './config';

export default function App() {
  const { 
    user, 
    token,
    theme, 
    activeTab, 
    setActiveTab,
    setComplaints, 
    addComplaint, 
    updateComplaint,
    isChatbotOpen, 
    setIsChatbotOpen,
    setWsConnected 
  } = useStore();

  const [authModal, setAuthModal] = useState(null);

  // Apply theme class on startup
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Fetch complaints from backend database on mount or when auth state shifts
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/complaints`);
        setComplaints(response.data);
      } catch (err) {
        console.error("Error connecting to FastAPI backend database:", err);
      }
    };
    fetchComplaints();
  }, [user, setComplaints]);

  // WebSocket support for real-time marker updates and statuses syncing
  useEffect(() => {
    let ws = null;
    const connectWS = () => {
      ws = new WebSocket(`${WS_BASE_URL}/ws`);
      
      ws.onopen = () => {
        console.log("WebSocket connected to RoadWatch gateway.");
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          console.log("WebSocket Broadcast received:", payload);
          if (payload.event === 'new_complaint') {
            addComplaint(payload.data);
          } else if (payload.event === 'update_complaint') {
            updateComplaint(payload.data);
          }
        } catch (err) {
          console.error("Error parsing WebSocket packet:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket connection closed. Reconnecting in 5s...");
        setWsConnected(false);
        setTimeout(connectWS, 5000);
      };

      ws.onerror = (err) => {
        console.error("WebSocket encountered an error:", err);
        ws.close();
      };
    };

    connectWS();
    return () => {
      if (ws) ws.close();
    };
  }, [addComplaint, updateComplaint, setWsConnected]);

  // If user is not authenticated, render split-screen Home landing page
  if (!user) {
    return (
      <Home 
        onExplore={() => setAuthModal('login')} 
      />
    );
  }

  // Active Tab content rendering switcher
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'map':
        return (
          <div className="flex-1 h-full relative overflow-hidden flex">
            {/* Map wrapper handles shrinking transition when chatbot slides in */}
            <div className={`h-full flex-1 transition-all duration-300 ${
              isChatbotOpen ? 'pr-[430px]' : ''
            }`}>
              <InteractiveMap />
            </div>

            {/* AI Chatbot slide-out panel */}
            <Chatbot />

            {/* Floating chatbot bubble toggle button on active map */}
            {!isChatbotOpen && (
              <button
                onClick={() => setIsChatbotOpen(true)}
                className="absolute bottom-6 right-6 p-4 bg-emerald-500 hover:bg-emerald-600 rounded-full text-white shadow-glow transition-all duration-300 hover:scale-115 shrink-0 z-30 flex items-center gap-2 animate-bounce"
              >
                <Bot size={22} className="animate-pulse" />
                <span className="text-xs font-bold font-sans tracking-wide">REPORT WITH AI</span>
              </button>
            )}
          </div>
        );
      case 'analytics':
        return <Analytics />;
      case 'incidents':
        return <IncidentManagement />;
      case 'authorities':
        return <Authorities />;
      case 'settings':
        return <Settings />;
      default:
        return <DashboardOverview />;
    }
  };

  // Authenticated full Dashboard View Grid layout
  return (
    <div className={`h-screen w-screen flex overflow-hidden ${
      theme === 'dark' ? 'bg-dark-bg text-white' : 'bg-light-bg text-light-text'
    }`}>
      {/* Collapsible Administrative Sidebar */}
      <Sidebar />

      {/* Main interactive window viewport */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Sub-header controls (quick mobile theme indicators) */}
        <div className={`px-6 py-3 border-b flex items-center justify-between z-20 ${
          theme === 'dark' ? 'bg-dark-sidebar/20 border-dark-border/40' : 'bg-white border-light-border/40'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 capitalize">
              Node: <span className="text-emerald-500 font-extrabold uppercase">Velachery (Chennai)</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider">
              {user.role === 'authority' ? '⚠️ Municipal Console' : '🛡️ Zonal Citizen'}
            </span>
          </div>
        </div>

        {/* Tab view viewport */}
        <div className="flex-1 h-full overflow-hidden flex flex-col">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
