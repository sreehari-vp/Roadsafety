import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useStore } from '../store/useStore';
import { X, Mail, Lock, User as UserIcon, Phone, ShieldCheck, HelpCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Login Schema
const loginSchema = yup.object().shape({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required")
});

// Register Schema
const registerSchema = yup.object().shape({
  full_name: yup.string().required("Full name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  phone_number: yup.string().required("Phone number is required"),
  role: yup.string().oneOf(["user", "authority"], "Invalid role").required("Role is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirm_password: yup.string().oneOf([yup.ref('password'), null], "Passwords must match").required("Confirm password is required")
});

export default function AuthPanel({ onClose, initialTab = 'login' }) {
  const { theme, setUser, setToken } = useStore();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Forms setup
  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm({
    resolver: yupResolver(loginSchema)
  });

  const { register: registerSignup, handleSubmit: handleSignupSubmit, formState: { errors: signupErrors } } = useForm({
    resolver: yupResolver(registerSchema)
  });

  const onLogin = async (data) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, data);
      setToken(response.data.access_token);
      setUser(response.data.user);
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || "Incorrect email or password. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async (data) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const signupData = {
        email: data.email,
        password: data.password,
        full_name: data.full_name,
        phone_number: data.phone_number,
        role: data.role
      };
      const response = await axios.post(`${API_BASE_URL}/api/auth/signup`, signupData);
      setToken(response.data.access_token);
      setUser(response.data.user);
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || "Signup failed. Email might already exist.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`w-full max-w-md rounded-2xl border shadow-premium overflow-hidden transition-all duration-300 animate-scaleUp ${
        theme === 'dark'
          ? 'bg-dark-card border-dark-border text-white glass-panel'
          : 'bg-white border-light-border text-light-text glass-panel-light shadow-premium-light'
      }`}>
        {/* Header Tabs */}
        <div className="flex border-b border-dark-border/10">
          <button
            onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
            className={`flex-1 py-4 font-bold text-sm tracking-wide text-center border-b-2 transition-all ${
              activeTab === 'login'
                ? 'border-emerald-500 text-emerald-500 bg-emerald-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            SIGN IN
          </button>
          <button
            onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
            className={`flex-1 py-4 font-bold text-sm tracking-wide text-center border-b-2 transition-all ${
              activeTab === 'register'
                ? 'border-emerald-500 text-emerald-500 bg-emerald-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            CREATE ACCOUNT
          </button>
          
          <button 
            onClick={onClose}
            className={`p-4 border-l border-dark-border/10 text-slate-400 hover:text-red-400 transition-colors`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold flex items-center gap-2">
              <X size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            /* LOGIN FORM */
            <form onSubmit={handleLoginSubmit(onLogin)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  <input
                    type="email"
                    placeholder="name@roadwatch.org"
                    {...registerLogin('email')}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                </div>
                {loginErrors.email && <span className="text-[10px] text-red-500 font-bold mt-1">{loginErrors.email.message}</span>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerLogin('password')}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                </div>
                {loginErrors.password && <span className="text-[10px] text-red-500 font-bold mt-1">{loginErrors.password.message}</span>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-sm tracking-wide shadow-glow transition-all disabled:opacity-50 mt-2 glow-button"
              >
                {loading ? "Authenticating..." : "SIGN IN TO DASHBOARD"}
              </button>

              <div className="mt-2 text-center">
                <span className="text-xs text-slate-400">Demo User: <strong>user@roadwatch.org</strong> / <strong>user123</strong></span>
                <br />
                <span className="text-xs text-slate-400">Demo Admin: <strong>admin@roadwatch.org</strong> / <strong>admin123</strong></span>
              </div>
            </form>
          ) : (
            /* SIGNUP FORM */
            <form onSubmit={handleSignupSubmit(onSignup)} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="John Doe"
                    {...registerSignup('full_name')}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                </div>
                {signupErrors.full_name && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.full_name.message}</span>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  <input
                    type="email"
                    placeholder="john@roadwatch.org"
                    {...registerSignup('email')}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                </div>
                {signupErrors.email && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.email.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 text-slate-400" size={14} />
                    <input
                      type="text"
                      placeholder="+91 99999..."
                      {...registerSignup('phone_number')}
                      className={`w-full pl-8 pr-2 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                      }`}
                    />
                  </div>
                  {signupErrors.phone_number && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.phone_number.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Role</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-3.5 text-slate-400" size={14} />
                    <select
                      {...registerSignup('role')}
                      className={`w-full pl-8 pr-2 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        theme === 'dark' ? 'bg-dark-bg border-dark-border text-white' : 'bg-slate-50 border-light-border text-slate-800'
                      }`}
                    >
                      <option value="user">User</option>
                      <option value="authority">Authority</option>
                    </select>
                  </div>
                  {signupErrors.role && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.role.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerSignup('password')}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                  {signupErrors.password && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.password.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase font-bold tracking-wider text-slate-400">Confirm Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerSignup('confirm_password')}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                      theme === 'dark' ? 'bg-dark-bg border-dark-border text-white placeholder-slate-500' : 'bg-slate-50 border-light-border text-slate-800'
                    }`}
                  />
                  {signupErrors.confirm_password && <span className="text-[10px] text-red-500 font-bold mt-0.5">{signupErrors.confirm_password.message}</span>}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-sm tracking-wide shadow-glow transition-all disabled:opacity-50 mt-2 glow-button"
              >
                {loading ? "Creating Account..." : "REGISTER ACCOUNT"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
