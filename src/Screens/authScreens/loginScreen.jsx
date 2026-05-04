import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { theme } from '../../Components/theme';
import logo from '../../assets/logo.png';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const LoginScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(location.state?.error || '');
  const [focusedField, setFocusedField] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      const response = await restService.auth.login({ email, password });
      const userDetails = response.userDetails || response.user || {};
      const userRole = String(userDetails?.role || '').toLowerCase();

      if (userRole !== 'admin') {
        authStorage.clear();
        setError('Only admin can login to the admin dashboard.');
        return;
      }

      authStorage.setToken(response.token);
      authStorage.setUser(userDetails);
      navigate('/dashboard');
    } catch (requestError) {
      const message = requestError?.response?.data?.message || 'Invalid email or password';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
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
      top: '10%',
      right: '5%',
      width: '400px',
      height: '400px',
      borderRadius: '50%',
      background: `radial-gradient(circle, ${theme.colors.primary}30 0%, transparent 70%)`,
      animation: 'float 6s ease-in-out infinite',
    },
    orb2: {
      position: 'absolute',
      bottom: '5%',
      left: '10%',
      width: '350px',
      height: '350px',
      borderRadius: '50%',
      background: `radial-gradient(circle, ${theme.colors.secondary}25 0%, transparent 70%)`,
      animation: 'float 8s ease-in-out infinite 2s',
    },
    leftSection: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      zIndex: 10,
    },
    rightSection: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      zIndex: 10,
    },
    brandContainer: {
      textAlign: 'center',
      maxWidth: '400px',
    },
    logoContainer: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '2rem',
    },
    logoImage: {
      width: '180px',
      height: 'auto',
      objectFit: 'contain',
      filter: 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.3))',
    },
    brandTitle: {
      fontSize: '2.5rem',
      fontWeight: '700',
      color: theme.colors.text,
      margin: '0 0 1rem 0',
      letterSpacing: '-1px',
    },
    brandSubtitle: {
      fontSize: '1.125rem',
      color: theme.colors.textSecondary,
      margin: 0,
      lineHeight: 1.6,
    },
    features: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
      marginTop: '3rem',
      textAlign: 'left',
    },
    feature: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      color: theme.colors.textSecondary,
      fontSize: '0.95rem',
    },
    featureIcon: {
      width: '32px',
      height: '32px',
      borderRadius: theme.borderRadius.md,
      background: `${theme.colors.primary}20`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
    },
    formCard: {
      width: '100%',
      maxWidth: '420px',
      background: theme.colors.backgroundLight,
      borderRadius: theme.borderRadius.xl,
      padding: '2.5rem',
      boxShadow: theme.shadows.xl,
      border: `1px solid ${theme.colors.surface}`,
    },
    formTitle: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: theme.colors.text,
      margin: '0 0 0.5rem 0',
    },
    formSubtitle: {
      fontSize: '0.95rem',
      color: theme.colors.textSecondary,
      margin: '0 0 2rem 0',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    },
    label: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: theme.colors.text,
    },
    inputWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    },
    input: (focused) => ({
      width: '100%',
      padding: '0.875rem 1rem',
      paddingRight: focused === 'password' ? '3rem' : '1rem',
      fontSize: '1rem',
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      border: `2px solid ${focused ? theme.colors.primary : 'transparent'}`,
      borderRadius: theme.borderRadius.lg,
      outline: 'none',
      transition: theme.transitions.fast,
      boxSizing: 'border-box',
    }),
    inputIcon: {
      position: 'absolute',
      left: '1rem',
      color: theme.colors.textSecondary,
      fontSize: '1.25rem',
      pointerEvents: 'none',
    },
    passwordToggle: {
      position: 'absolute',
      right: '1rem',
      background: 'none',
      border: 'none',
      color: theme.colors.textSecondary,
      cursor: 'pointer',
      padding: '0.25rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.25rem',
      transition: theme.transitions.fast,
    },
    error: {
      color: theme.colors.error,
      fontSize: '0.875rem',
      textAlign: 'center',
      padding: '0.75rem',
      background: `${theme.colors.error}15`,
      borderRadius: theme.borderRadius.md,
      margin: '0',
    },
    forgotPassword: {
      textAlign: 'right',
      marginTop: '-0.5rem',
    },
    forgotPasswordLink: {
      color: theme.colors.primary,
      fontSize: '0.875rem',
      textDecoration: 'none',
      cursor: 'pointer',
      transition: theme.transitions.fast,
    },
    submitButton: {
      width: '100%',
      padding: '1rem',
      fontSize: '1rem',
      fontWeight: '600',
      color: theme.colors.text,
      background: theme.colors.gradient,
      border: 'none',
      borderRadius: theme.borderRadius.lg,
      cursor: isLoading ? 'not-allowed' : 'pointer',
      transition: theme.transitions.normal,
      marginTop: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      opacity: isLoading ? 0.7 : 1,
      boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)',
    },
    spinner: {
      width: '20px',
      height: '20px',
      border: '2px solid transparent',
      borderTopColor: theme.colors.text,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    },
    divider: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      margin: '1.5rem 0',
    },
    dividerLine: {
      flex: 1,
      height: '1px',
      background: theme.colors.surface,
    },
    dividerText: {
      color: theme.colors.textSecondary,
      fontSize: '0.875rem',
    },
    signupText: {
      textAlign: 'center',
      color: theme.colors.textSecondary,
      fontSize: '0.95rem',
      margin: 0,
    },
    signupLink: {
      color: theme.colors.primary,
      textDecoration: 'none',
      fontWeight: '600',
      cursor: 'pointer',
      marginLeft: '0.25rem',
    },
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(5deg); }
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          input::placeholder {
            color: ${theme.colors.textSecondary};
            opacity: 0.7;
          }
          button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5) !important;
          }
          a:hover {
            opacity: 0.8;
          }
          @media (max-width: 900px) {
            .login-container > div:first-child {
              display: none !important;
            }
          }
        `}
      </style>

      <div style={styles.backgroundOrbs}>
        <div style={styles.orb1}></div>
        <div style={styles.orb2}></div>
      </div>

      <div style={styles.leftSection} className="login-left">
        <div style={styles.brandContainer}>
          <div style={styles.logoContainer}>
            <img src={logo} alt="FIVOPAY Logo" style={styles.logoImage} />
          </div>
          <h1 style={styles.brandTitle}>HRMS System</h1>
          <p style={styles.brandSubtitle}>
            Streamline your workforce management with our comprehensive 
            Human Resource Management System.
          </p>
          
          <div style={styles.features}>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>👥</span>
              <span>Employee Management & Records</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>📅</span>
              <span>Attendance & Leave Tracking</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>💰</span>
              <span>Payroll & Tax Management</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>📊</span>
              <span>Reports & Analytics Dashboard</span>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.rightSection}>
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Welcome Back</h2>
          <p style={styles.formSubtitle}>Sign in to your account to continue</p>

          <form style={styles.form} onSubmit={handleSubmit}>
            {error && <p style={styles.error}>{error}</p>}

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrapper}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  style={styles.input(focusedField === 'email')}
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  style={styles.input(focusedField === 'password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.passwordToggle}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div style={styles.forgotPassword}>
              <a style={styles.forgotPasswordLink}>Forgot password?</a>
            </div>

            <button type="submit" style={styles.submitButton} disabled={isLoading}>
              {isLoading ? (
                <>
                  <div style={styles.spinner}></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div style={styles.divider}>
            <div style={styles.dividerLine}></div>
            <span style={styles.dividerText}>or</span>
            <div style={styles.dividerLine}></div>
          </div>

          <p style={styles.signupText}>
            Don't have an account?
            <a style={styles.signupLink}>Sign up</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
