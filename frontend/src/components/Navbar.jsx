import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Sun, Moon, Menu, X, ShieldAlert, LogOut } from 'lucide-react';

export default function Navbar({ onAuthClick }) {
  const { theme, toggleTheme, user, logout } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? theme === 'dark' 
          ? 'bg-dark-bg/85 border-b border-dark-border/60 py-3 shadow-premium backdrop-blur-md'
          : 'bg-light-bg/85 border-b border-light-border/60 py-3 shadow-premium-light backdrop-blur-md'
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="p-2 bg-gradient-to-tr from-emerald-500 to-green-600 rounded-lg text-white shadow-glow">
            <ShieldAlert size={22} className="animate-pulse" />
          </div>
          <span className={`font-bold text-xl tracking-tight ${theme === 'dark' ? 'text-white' : 'text-light-text'}`}>
            ROADWATCH <span className="text-emerald-500">2.0</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className={`font-medium text-sm transition-colors hover:text-emerald-500 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Features</a>
          <a href="#achievements" className={`font-medium text-sm transition-colors hover:text-emerald-500 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Achievements</a>
          <a href="#explore" className={`font-medium text-sm transition-colors hover:text-emerald-500 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Live Dashboard</a>
        </div>

        {/* Desktop Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-all border ${
              theme === 'dark' 
                ? 'border-dark-border hover:bg-dark-card text-yellow-400' 
                : 'border-light-border hover:bg-light-bg text-indigo-600'
            }`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-light-text'}`}>
                Hi, {user.full_name.split(' ')[0]}
              </span>
              <button 
                onClick={logout}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/20 transition-all"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          ) : (
            <>
              <button 
                onClick={() => onAuthClick('login')}
                className={`px-4 py-2 font-semibold text-sm rounded-lg border transition-all ${
                  theme === 'dark' 
                    ? 'border-dark-border hover:bg-dark-card text-white' 
                    : 'border-light-border hover:bg-light-bg text-light-text'
                }`}
              >
                Sign In
              </button>
              <button 
                onClick={() => onAuthClick('register')}
                className="px-4 py-2 font-semibold text-sm rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 shadow-glow transition-all glow-button"
              >
                Register
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="md:hidden flex items-center gap-3">
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-full border ${
              theme === 'dark' ? 'border-dark-border text-yellow-400' : 'border-light-border text-indigo-600'
            }`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg border ${
              theme === 'dark' ? 'border-dark-border text-white' : 'border-light-border text-light-text'
            }`}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className={`md:hidden absolute top-full left-0 right-0 border-t py-6 px-6 flex flex-col gap-4 shadow-lg backdrop-blur-lg animate-fadeIn ${
          theme === 'dark' ? 'bg-dark-bg/95 border-dark-border/80' : 'bg-light-bg/95 border-light-border/80'
        }`}>
          <a href="#features" onClick={() => setMobileMenuOpen(false)} className={`font-medium py-2 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Features</a>
          <a href="#achievements" onClick={() => setMobileMenuOpen(false)} className={`font-medium py-2 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Achievements</a>
          <a href="#explore" onClick={() => setMobileMenuOpen(false)} className={`font-medium py-2 ${theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'}`}>Live Dashboard</a>
          
          <hr className={theme === 'dark' ? 'border-dark-border' : 'border-light-border'} />
          
          {user ? (
            <div className="flex flex-col gap-3">
              <span className={`text-sm ${theme === 'dark' ? 'text-white' : 'text-light-text'}`}>Logged in as <strong>{user.full_name}</strong></span>
              <button 
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-center transition-all flex items-center justify-center gap-2"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => { onAuthClick('login'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 rounded-lg border font-semibold text-center ${
                  theme === 'dark' ? 'border-dark-border text-white hover:bg-dark-card' : 'border-light-border text-light-text hover:bg-light-bg'
                }`}
              >
                Sign In
              </button>
              <button 
                onClick={() => { onAuthClick('register'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-center shadow-glow"
              >
                Register
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
