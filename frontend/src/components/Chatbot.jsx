import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Send, Bot, X, Sparkles, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

export default function Chatbot() {
  const { theme, isChatbotOpen, setIsChatbotOpen, token, addComplaint } = useStore();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am ROADWATCH 2.0 AI Agent. 🚨 I help citizens report road failures, potholes, and hazards directly to Smart City authorities using AI. Tell me what's wrong, or click a suggestion below!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  
  const chatEndRef = useRef(null);

  const suggestions = [
    "Huge pothole causing traffic on Taramani Link Road",
    "Water logging near Vijaya Nagar Road after the rain",
    "Broken street lights making Dhandeeswaram Road very dark"
  ];

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSend = async (text) => {
    if (!text.trim() || isLoading) return;
    
    // Add user message
    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/chatbot`, {
        message: text,
        session_id: sessionId
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = response.data;
      setSessionId(data.session_id);

      // Add assistant response
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);

      // If a complaint was registered, inject it into the store to update map in real-time
      if (data.complaint_registered && data.complaint) {
        addComplaint(data.complaint);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, { 
        role: 'assistant', 
        content: "⚠️ Sorry, I encountered an error connecting to the AI brain. Please make sure the backend server is running on port 8000." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isChatbotOpen) return null;

  return (
    <div className={`fixed top-20 right-4 bottom-4 w-[420px] max-w-[calc(100vw-2rem)] rounded-2xl flex flex-col overflow-hidden border shadow-premium z-40 transition-all duration-300 animate-slideInRight ${
      theme === 'dark'
        ? 'bg-dark-card border-dark-border text-white'
        : 'bg-white border-light-border text-light-text'
    }`}>
      {/* Panel Header */}
      <div className="p-4 border-b flex items-center justify-between bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border-dark-border/20">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500 rounded-lg text-white animate-pulse">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight flex items-center gap-1.5">
              RoadWatch AI Assistant
              <Sparkles size={13} className="text-yellow-400 fill-yellow-400" />
            </h3>
            <span className="text-[10px] text-emerald-500 font-semibold tracking-wide uppercase">Active NLP Core</span>
          </div>
        </div>
        <button 
          onClick={() => setIsChatbotOpen(false)}
          className={`p-1.5 rounded-lg border transition-all ${
            theme === 'dark' ? 'border-dark-border hover:bg-dark-bg text-dark-textMuted' : 'border-light-border hover:bg-light-bg text-light-textMuted'
          }`}
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 chat-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}>
            <div className={`p-2 rounded-lg flex items-center justify-center shrink-0 w-8 h-8 ${
              msg.role === 'user'
                ? 'bg-emerald-500 text-white'
                : 'bg-dark-border/40 border border-dark-border/10 text-emerald-500'
            }`}>
              {msg.role === 'user' ? 'U' : <Bot size={16} />}
            </div>
            
            <div className={`p-3.5 rounded-2xl text-sm leading-relaxed border ${
              msg.role === 'user'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 rounded-tr-none'
                : theme === 'dark'
                  ? 'bg-dark-sidebar/40 border-dark-border text-dark-text rounded-tl-none'
                  : 'bg-light-bg border-light-border text-light-text rounded-tl-none'
            }`}>
              <div className="whitespace-pre-line font-sans font-medium">{msg.content}</div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="p-2 rounded-lg bg-dark-border/40 text-emerald-500 shrink-0 w-8 h-8 flex items-center justify-center">
              <Bot size={16} />
            </div>
            <div className={`p-3.5 rounded-2xl rounded-tl-none text-sm border flex items-center gap-1.5 ${
              theme === 'dark' ? 'bg-dark-sidebar/40 border-dark-border' : 'bg-light-bg border-light-border'
            }`}>
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested prompts on startup */}
      {messages.length === 1 && (
        <div className="px-4 py-2 flex flex-col gap-1.5">
          <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500">Suggestions</span>
          <div className="flex flex-col gap-1.5">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s)}
                className={`text-xs py-2 px-3 rounded-lg text-left border transition-all ${
                  theme === 'dark' 
                    ? 'border-dark-border bg-dark-sidebar/20 hover:bg-dark-border text-dark-textMuted hover:text-white' 
                    : 'border-light-border bg-light-bg/50 hover:bg-light-border text-light-textMuted hover:text-light-text'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input controls */}
      <div className="p-4 border-t border-dark-border/20 bg-dark-sidebar/10">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe a road complaint..."
            disabled={isLoading}
            className={`flex-1 px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
              theme === 'dark'
                ? 'bg-dark-bg border-dark-border text-white placeholder-dark-textMuted/60'
                : 'bg-light-bg border-light-border text-light-text placeholder-light-textMuted'
            }`}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white shadow-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
