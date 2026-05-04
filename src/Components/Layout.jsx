import { useState } from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const styles = {
    container: {
      display: 'flex',
      minHeight: '100vh',
      background: '#f8fafc',
    },
    mainContent: {
      flex: 1,
      marginLeft: isCollapsed ? '80px' : '260px',
      transition: 'margin-left 0.3s ease',
      minHeight: '100vh',
      position: 'relative',
      minWidth: 0,
      overflowX: 'hidden',
    },
    mobileMenuBtn: {
      position: 'fixed',
      top: '1rem',
      left: isCollapsed ? '90px' : '270px',
      width: '40px',
      height: '40px',
      borderRadius: '10px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
      padding: '8px',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      zIndex: 99,
    },
    hamburgerLine: {
      width: '20px',
      height: '2.5px',
      background: '#6b7280',
      borderRadius: '2px',
      transition: 'all 0.3s ease',
    },
  };

  return (
    <div style={styles.container}>
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      
      {/* Floating hamburger button */}
      {/* <button 
        style={styles.mobileMenuBtn}
        onClick={() => setIsCollapsed(!isCollapsed)}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="mobile-menu-btn"
      >
        <span style={{
          ...styles.hamburgerLine,
          transform: isCollapsed ? 'rotate(0deg)' : 'translateY(7px) rotate(45deg)',
        }}></span>
        <span style={{
          ...styles.hamburgerLine,
          opacity: isCollapsed ? 1 : 0,
          width: isCollapsed ? '20px' : '0px',
        }}></span>
        <span style={{
          ...styles.hamburgerLine,
          transform: isCollapsed ? 'rotate(0deg)' : 'translateY(-7px) rotate(-45deg)',
        }}></span>
      </button> */}

      <main style={styles.mainContent}>
        {children}
      </main>

      <style>
        {`
          .mobile-menu-btn:hover {
            background: #f3f4f6 !important;
            border-color: #8b5cf6 !important;
          }
          .mobile-menu-btn:hover span {
            background: #8b5cf6 !important;
          }
        `}
      </style>
    </div>
  );
};

export default Layout;
