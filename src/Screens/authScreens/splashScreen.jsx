import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { theme } from '../../Components/theme';
import logo from '../../assets/logo.png';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    const timer = setTimeout(() => {
      navigate('/login');
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [navigate]);

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: theme.colors.gradientSecondary,
      position: 'relative',
      overflow: 'hidden',
    },
    backgroundOrbs: {
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    orb1: {
      position: 'absolute',
      top: '-10%',
      right: '-10%',
      width: '500px',
      height: '500px',
      borderRadius: '50%',
      background: `radial-gradient(circle, ${theme.colors.primary}40 0%, transparent 70%)`,
      animation: 'pulse 4s ease-in-out infinite',
    },
    orb2: {
      position: 'absolute',
      bottom: '-15%',
      left: '-10%',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: `radial-gradient(circle, ${theme.colors.secondary}30 0%, transparent 70%)`,
      animation: 'pulse 5s ease-in-out infinite 1s',
    },
    orb3: {
      position: 'absolute',
      top: '40%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '300px',
      height: '300px',
      borderRadius: '50%',
      background: `radial-gradient(circle, ${theme.colors.primaryLight}20 0%, transparent 70%)`,
      animation: 'pulse 3s ease-in-out infinite 0.5s',
    },
    content: {
      zIndex: 10,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2rem',
    },
    logoContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      animation: 'logoFloat 3s ease-in-out infinite',
    },
    logoImage: {
      width: '250px',
      height: 'auto',
      objectFit: 'contain',
      filter: 'drop-shadow(0 0 30px rgba(99, 102, 241, 0.4))',
    },
    progressContainer: {
      width: '200px',
      height: '4px',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.full,
      overflow: 'hidden',
      marginTop: '1rem',
    },
    progressBar: {
      height: '100%',
      background: theme.colors.gradient,
      borderRadius: theme.borderRadius.full,
      transition: 'width 0.1s ease',
      width: `${progress}%`,
    },
    loadingText: {
      fontSize: '0.875rem',
      color: theme.colors.textSecondary,
      marginTop: '0.5rem',
    },
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 0.5; transform: scale(1); }
            50% { opacity: 0.8; transform: scale(1.1); }
          }
          @keyframes logoFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
          }
        `}
      </style>
      
      <div style={styles.backgroundOrbs}>
        <div style={styles.orb1}></div>
        <div style={styles.orb2}></div>
        <div style={styles.orb3}></div>
      </div>

      <div style={styles.content}>
        <div style={styles.logoContainer}>
          <img src={logo} alt="FIVOPAY Logo" style={styles.logoImage} />
        </div>

        <div>
          <div style={styles.progressContainer}>
            <div style={styles.progressBar}></div>
          </div>
          <p style={styles.loadingText}>Loading...</p>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
