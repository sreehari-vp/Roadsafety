import React, { useState } from 'react';
import ReactCountUp from 'react-countup';
const CountUp = ReactCountUp.default || ReactCountUp;
import { useStore } from '../store/useStore';
import Navbar from '../components/Navbar';
import AchievementsCarousel from '../components/Carousel';
import AuthPanel from '../components/AuthPanel';
import { Play, ArrowRight, Brain, AlertOctagon, TrendingUp, Sparkles } from 'lucide-react';

export default function Home({ onExplore }) {
  const { theme } = useStore();
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null

  // Animated-like mockup statistics
  const stats = [
    { value: "1,240+", label: "Incidents Solved" },
    { value: "98.4%", label: "AI Parsing Accuracy" },
    { value: "12+", label: "Chennai Roads Logged" },
    { value: "< 2 min", label: "Resolution Dispatch" }
  ];

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-300 ${
      theme === 'dark' ? 'bg-dark-bg text-white' : 'bg-light-bg text-light-text'
    }`}>
      {/* Premium background grid mesh and glowing circles */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-teal-500/10 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <Navbar onAuthClick={(type) => setAuthModal(type)} />

      {/* Hero Split Section */}
      <main className="max-w-7xl mx-auto px-6 pt-32 pb-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero details */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-bold uppercase tracking-widest mb-6 animate-pulse">
              <Sparkles size={12} className="fill-emerald-500" />
              <span>Next-Gen Smart City SaaS</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none mb-6">
              ROADWATCH <span className="text-emerald-500">2.0</span>
              <span className="block text-2xl md:text-3xl font-semibold text-slate-400 mt-3 font-sans">
                AI Powered Smart Road Monitoring
              </span>
            </h1>

            <p className={`text-base md:text-lg mb-8 leading-relaxed font-medium ${
              theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'
            }`}>
              Monitor, report, analyze, and resolve critical road hazards instantly using high-performance Artificial Intelligence. Empowering citizens and municipalities to build safer, smoother corridors in real-time.
            </p>

            <div className="flex flex-wrap gap-4 mb-10 w-full">
              <button 
                onClick={onExplore}
                className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-sm tracking-wide shadow-glow flex items-center gap-2 glow-button"
              >
                <span>EXPLORE LIVE DASHBOARD</span>
                <ArrowRight size={16} />
              </button>
              
              <button 
                onClick={() => setAuthModal('login')}
                className={`px-6 py-3.5 rounded-xl border font-bold text-sm tracking-wide transition-all flex items-center gap-2 ${
                  theme === 'dark' ? 'border-dark-border hover:bg-dark-card text-white' : 'border-light-border hover:bg-light-bg text-light-text'
                }`}
              >
                <Play size={14} className="fill-current" />
                <span>HOW IT WORKS</span>
              </button>
            </div>

            {/* Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full pt-6 border-t border-dark-border/10">
              {stats.map((s, idx) => (
                <div key={idx} className="flex flex-col">
                  <span className="text-2xl md:text-3xl font-extrabold text-emerald-500 tracking-tight">
                    {(() => {
                      const numeric = parseFloat(s.value.replace(/[^0-9.]/g, ''));
                      const suffixMatch = s.value.match(/[^0-9.,\s]+/);
                      const suffix = suffixMatch ? suffixMatch[0] : '';
                      return (
                        <>
                          <CountUp end={numeric} duration={2} separator="," />
                          {suffix}
                        </>
                      );
                    })()}
                  </span>
                  <span className={`text-[10px] md:text-xs font-bold uppercase tracking-wider ${
                    theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'
                  }`}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right visual dashboard screenshot mockup */}
          <div className="lg:col-span-5 w-full flex justify-center">
            <div className={`p-4 rounded-2xl border w-full max-w-md shadow-premium transform hover:rotate-1 hover:scale-[1.02] transition-all duration-500 ${
              theme === 'dark' ? 'bg-dark-card border-dark-border/80 glass-panel' : 'bg-white border-light-border glass-panel-light shadow-premium-light'
            }`}>
              <div className="flex items-center justify-between border-b border-dark-border/10 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Velachery Hub live</span>
              </div>
              
              {/* Mockup content */}
              <div className="flex flex-col gap-4">
                <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-dark-bg/60 border-dark-border/40' : 'bg-slate-50 border-light-border/40'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="text-emerald-500 shrink-0" size={18} />
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">AI Complaint Parser</span>
                  </div>
                  <p className="text-xs text-slate-400 italic">"There is a deep water logged area causing severe block near Velachery Main Road."</p>
                  
                  <div className="mt-3 flex items-center justify-between gap-1 text-[9px] uppercase font-extrabold tracking-wider bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400">
                    <span>📍 Velachery Road</span>
                    <span>⚠️ Critical</span>
                    <span>📂 Water logging</span>
                  </div>
                </div>

                {/* Simulated database logs */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400">
                    <span>Active Incident Hub</span>
                    <span className="text-emerald-500 animate-pulse">● online</span>
                  </div>

                  <div className={`flex items-center justify-between p-2 rounded-lg border text-xs ${
                    theme === 'dark' ? 'bg-dark-sidebar/40 border-dark-border/40' : 'bg-slate-50 border-light-border/40'
                  }`}>
                    <span className="font-semibold text-red-500">#CW-8409 Pothole</span>
                    <span className="text-[10px] bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full font-bold">RAISED</span>
                  </div>

                  <div className={`flex items-center justify-between p-2 rounded-lg border text-xs ${
                    theme === 'dark' ? 'bg-dark-sidebar/40 border-dark-border/40' : 'bg-slate-50 border-light-border/40'
                  }`}>
                    <span className="font-semibold text-amber-500">#CW-8408 Flooding</span>
                    <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-bold">WORKING</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel section */}
        <section id="achievements" className="mt-24 pt-16 border-t border-dark-border/10">
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight">Smart City Accomplishments</h2>
            <p className={`text-sm mt-3 max-w-xl ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>
              Roadwatch is actively helping municipalities map road stress, track complaints, and execute repairs transparently.
            </p>
          </div>
          
          <AchievementsCarousel />
        </section>
      </main>

      {/* Footer copyright */}
      <footer className={`py-8 text-center text-xs font-semibold border-t ${
        theme === 'dark' ? 'border-dark-border/45 text-slate-500' : 'border-light-border text-slate-400'
      }`}>
        © {new Date().getFullYear()} ROADWATCH 2.0 Corporation. Chennai Smart City Initiative. All rights reserved.
      </footer>

      {/* Auth Modal Overlay */}
      {authModal && (
        <AuthPanel 
          initialTab={authModal} 
          onClose={() => setAuthModal(null)} 
        />
      )}
    </div>
  );
}
