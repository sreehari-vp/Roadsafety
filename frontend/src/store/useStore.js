import { create } from 'zustand';

const getInitialTheme = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

export const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  theme: getInitialTheme(),
  complaints: [],
  isChatbotOpen: false,
  activeMarker: null,
  activeTab: 'dashboard',
  wsConnected: false,

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  setToken: (token) => {
    localStorage.setItem('token', token);
    set({ token });
  },

  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    
    // Apply styling class to body
    if (newTheme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    }
    
    return { theme: newTheme };
  }),

  setComplaints: (complaints) => set({ complaints }),

  addComplaint: (complaint) => set((state) => {
    // Avoid duplicates
    if (state.complaints.some((c) => c.id === complaint.id)) return state;
    return { complaints: [complaint, ...state.complaints] };
  }),

  updateComplaint: (updatedComplaint) => set((state) => ({
    complaints: state.complaints.map((c) => 
      c.id === updatedComplaint.id ? { ...c, ...updatedComplaint } : c
    )
  })),

  setIsChatbotOpen: (isChatbotOpen) => set({ isChatbotOpen }),
  setActiveMarker: (activeMarker) => set({ activeMarker }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setWsConnected: (wsConnected) => set({ wsConnected }),

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null, activeTab: 'dashboard', isChatbotOpen: false });
  }
}));
