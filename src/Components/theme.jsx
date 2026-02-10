// HRMS Theme Configuration
export const theme = {
  colors: {
    primary: '#6366f1',      // Indigo
    primaryDark: '#4f46e5',
    primaryLight: '#818cf8',
    secondary: '#10b981',    // Emerald
    secondaryDark: '#059669',
    accent: '#f59e0b',       // Amber
    background: '#0f172a',   // Slate 900
    backgroundLight: '#1e293b', // Slate 800
    surface: '#334155',      // Slate 700
    text: '#f8fafc',         // Slate 50
    textSecondary: '#94a3b8', // Slate 400
    error: '#ef4444',
    success: '#22c55e',
    warning: '#f59e0b',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
    gradientSecondary: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    glow: '0 0 40px rgba(99, 102, 241, 0.3)',
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  },
  transitions: {
    fast: 'all 0.15s ease',
    normal: 'all 0.3s ease',
    slow: 'all 0.5s ease',
  }
};

export default theme;
