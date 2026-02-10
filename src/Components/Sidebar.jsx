import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';

// Simple SVG Icon component
const Icon = ({ name, isActive }) => {
  const color = isActive ? '#ffffff' : '#6b7280';
  
  const icons = {
    dashboard: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
    employees: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    attendances: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    calendar: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    leaves: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="15" x2="15" y2="15" />
      </svg>
    ),
    payroll: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    documents: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    apps: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
    settings: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
    help: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  };

  return icons[name] || null;
};

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'employees', label: 'Employees', icon: 'employees', path: '/employees' },
    { id: 'attendances', label: 'Attendances', icon: 'attendances', path: '/attendances' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', path: '/calendar' },
    { id: 'leaves', label: 'Leaves', icon: 'leaves', path: '/leaves' },
    { id: 'payroll', label: 'Payroll', icon: 'payroll', path: '/payroll' },

  ];

  const userMenuItems = [
    { id: 'apps', label: 'Apps & Integration', icon: 'apps', path: '/apps' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' },
    { id: 'help', label: 'Help & Support', icon: 'help', path: '/help' },
  ];

  const styles = {
    sidebar: {
      width: isCollapsed ? '80px' : '260px',
      minHeight: '100vh',
      background: '#ffffff',
      borderRight: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.3s ease',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100,
    },
    header: {
      padding: '1.25rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid #e5e7eb',
    },
    logoContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    logo: {
      width: isCollapsed ? '40px' : '120px',
      height: 'auto',
      transition: 'width 0.3s ease',
    },
    collapseBtn: {
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
      padding: '8px',
      transition: 'all 0.2s ease',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    },
    hamburgerLine: {
      width: '18px',
      height: '2px',
      background: '#6b7280',
      borderRadius: '2px',
      transition: 'all 0.3s ease',
    },
    menuSection: {
      padding: '1rem 0.75rem',
      flex: 1,
    },
    sectionLabel: {
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      padding: '0 0.75rem',
      marginBottom: '0.5rem',
      display: isCollapsed ? 'none' : 'block',
    },
    menuList: {
      listStyle: 'none',
      margin: 0,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.25rem',
    },
    menuItem: (isActive) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: isCollapsed ? '0.75rem' : '0.75rem 1rem',
      borderRadius: '10px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      background: isActive ? '#8b5cf6' : 'transparent',
      color: isActive ? '#ffffff' : '#4b5563',
      justifyContent: isCollapsed ? 'center' : 'flex-start',
    }),
    menuIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '24px',
      height: '24px',
    },
    menuLabel: {
      fontSize: '0.925rem',
      fontWeight: '500',
      display: isCollapsed ? 'none' : 'block',
      whiteSpace: 'nowrap',
    },
    userSection: {
      padding: '1rem 0.75rem',
      borderTop: '1px solid #e5e7eb',
    },
    profileSection: {
      padding: '1rem',
      borderTop: '1px solid #e5e7eb',
    },
    profileContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.75rem',
      borderRadius: '10px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    avatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '1rem',
    },
    profileInfo: {
      display: isCollapsed ? 'none' : 'block',
      flex: 1,
    },
    profileName: {
      fontSize: '0.925rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    profileRole: {
      fontSize: '0.8rem',
      color: '#9ca3af',
      margin: 0,
    },
    chevron: {
      color: '#9ca3af',
      display: isCollapsed ? 'none' : 'block',
      fontSize: '1.25rem',
    },
  };

  return (
    <div style={styles.sidebar}>
      <style>
        {`
          .menu-item:hover {
            background: #f3f4f6 !important;
          }
          .menu-item.active:hover {
            background: #8b5cf6 !important;
          }
          .profile-container:hover {
            background: #f3f4f6;
          }
          .collapse-btn:hover {
            background: #f3f4f6 !important;
            border-color: #8b5cf6 !important;
          }
          .collapse-btn:hover span {
            background: #8b5cf6 !important;
          }
        `}
      </style>

      <div style={styles.header}>
        <div style={styles.logoContainer}>
          <img src={logo} alt="Logo" style={styles.logo} />
        </div>
        <button 
          style={styles.collapseBtn} 
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span style={{
            ...styles.hamburgerLine,
            transform: isCollapsed ? 'rotate(0deg)' : 'rotate(0deg)',
          }}></span>
          <span style={{
            ...styles.hamburgerLine,
            width: isCollapsed ? '18px' : '12px',
          }}></span>
          <span style={{
            ...styles.hamburgerLine,
            transform: isCollapsed ? 'rotate(0deg)' : 'rotate(0deg)',
          }}></span>
        </button>
      </div>

      <div style={styles.menuSection}>
        <p style={styles.sectionLabel}>Menu</p>
        <ul style={styles.menuList}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li
                key={item.id}
                style={styles.menuItem(isActive)}
                className={`menu-item ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span style={styles.menuIcon}>
                  <Icon name={item.icon} isActive={isActive} />
                </span>
                <span style={styles.menuLabel}>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div style={styles.userSection}>
        <p style={styles.sectionLabel}>User</p>
        <ul style={styles.menuList}>
          {userMenuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li
                key={item.id}
                style={styles.menuItem(isActive)}
                className={`menu-item ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span style={styles.menuIcon}>
                  <Icon name={item.icon} isActive={isActive} />
                </span>
                <span style={styles.menuLabel}>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div style={styles.profileSection}>
        <div style={styles.profileContainer} className="profile-container">
          <div style={styles.avatar}>AR</div>
          <div style={styles.profileInfo}>
            <p style={styles.profileName}>Aryan</p>
            <p style={styles.profileRole}>Software Developer</p>
          </div>
          <span style={styles.chevron}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
