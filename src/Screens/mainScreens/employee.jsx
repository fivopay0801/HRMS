import { useCallback, useEffect, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const EMPTY_EMPLOYEE_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'employee',
  department: '',
  designation: '',
  mobile: '',
  joinDate: '',
  status: 'active',
};

const Employee = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState('');
  const [employeeForm, setEmployeeForm] = useState(EMPTY_EMPLOYEE_FORM);
  const [topPerformers, setTopPerformers] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const user = authStorage.getUser();

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const getStatusColor = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'active') return '#22c55e';
    if (normalized === 'inactive') return '#ef4444';
    if (normalized === 'onboarding') return '#f59e0b';
    return '#6b7280';
  };

  const getAvatarColor = (name) => {
    const colors = ['#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Generate SVG path for area chart
  const generateAreaPath = (data, key, maxValue, width, height) => {
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (d[key] / maxValue) * height;
      return `${x},${y}`;
    });
    return `M0,${height} L${points.join(' L')} L${width},${height} Z`;
  };

  const generateLinePath = (data, key, maxValue, width, height) => {
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (d[key] / maxValue) * height;
      return `${x},${y}`;
    });
    return `M${points.join(' L')}`;
  };

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.employees.list({
        page: 1,
        limit: 100,
        search: searchQuery,
      });
      const list = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
      setEmployees(list);
    } catch {
      setError('Unable to load employees');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  const loadPerformanceStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [performanceRes, monthlyRes] = await Promise.all([
        restService.attendance.performanceSummary(3),
        restService.attendance.monthlyStats(new Date().getFullYear()),
      ]);

      const performers = Array.isArray(performanceRes?.data)
        ? performanceRes.data
        : Array.isArray(performanceRes)
          ? performanceRes
          : [];
      setTopPerformers(performers);

      const monthly = Array.isArray(monthlyRes?.data)
        ? monthlyRes.data
        : Array.isArray(monthlyRes)
          ? monthlyRes
          : [];
      setMonthlyStats(monthly);
    } catch {
      // Silently fail - stats are not critical
      setTopPerformers([]);
      setMonthlyStats([]);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
    loadPerformanceStats();
  }, [loadEmployees, loadPerformanceStats]);

  const validateEmployeeForm = () => {
    if (!employeeForm.firstName.trim()) return 'First name is required';
    if (!employeeForm.lastName.trim()) return 'Last name is required';
    if (!employeeForm.email.trim()) return 'Email is required';
    if (!/^\S+@\S+\.\S+$/.test(employeeForm.email.trim())) return 'Enter a valid email address';
    if (!employeeForm.department.trim()) return 'Department is required';
    if (!employeeForm.role.trim()) return 'Role is required';
    if (!employeeForm.joinDate.trim()) return 'Join date is required';
    return '';
  };

  const openCreateEmployeeModal = () => {
    setEditingEmployeeId('');
    setFormError('');
    setEmployeeForm(EMPTY_EMPLOYEE_FORM);
    setShowEmployeeModal(true);
  };

  const openEditEmployeeModal = (employee) => {
    setEditingEmployeeId(String(employee.id || employee._id || ''));
    setFormError('');
    setEmployeeForm({
      firstName: employee.firstName || employee.name?.split(' ')[0] || '',
      lastName: employee.lastName || employee.name?.split(' ').slice(1).join(' ') || '',
      email: employee.email || '',
      role: employee.role && employee.role !== '-' ? employee.role : 'employee',
      department: employee.department && employee.department !== '-' ? employee.department : '',
      designation: employee.designation || '',
      mobile: employee.mobile && employee.mobile !== '-' ? employee.mobile : employee.phone || '',
      joinDate: employee.joinDate && employee.joinDate !== '-' ? String(employee.joinDate).slice(0, 10) : '',
      status: employee.status || 'active',
    });
    setShowEmployeeModal(true);
  };

  const handleDeleteEmployee = async (employee) => {
    const employeeName = employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'this employee';
    const employeeId = employee.id || employee._id;

    if (!employeeId) {
      alert('Cannot delete: Employee ID not found');
      return;
    }

    const confirmed = window.confirm(`Are you sure you want to delete ${employeeName}?\n\nThis action cannot be undone.`);
    if (!confirmed) return;

    setLoading(true);
    try {
      await restService.employees.archive(employeeId);
      alert(`✅ ${employeeName} has been deleted successfully.`);
      await loadEmployees();
    } catch (err) {
      alert(`❌ Failed to delete ${employeeName}. ${err?.response?.data?.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const closeEmployeeModal = () => {
    setShowEmployeeModal(false);
    setEditingEmployeeId('');
    setEmployeeForm(EMPTY_EMPLOYEE_FORM);
    setFormError('');
  };

  const handleEmployeeFormSubmit = async () => {
    const validationError = validateEmployeeForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...employeeForm,
        email: employeeForm.email.trim().toLowerCase(),
      };
      if (editingEmployeeId) {
        await restService.employees.update(editingEmployeeId, payload);
      } else {
        await restService.employees.create(payload);
      }
      closeEmployeeModal();
      await loadEmployees();
    } catch (requestError) {
      setFormError(requestError?.response?.data?.message || 'Unable to save employee');
    } finally {
      setSaving(false);
    }
  };

  const list = employees.map((emp) => ({
    ...emp,
    name: emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`.trim(),
    role: emp.role || '-',
    department: emp.department || '-',
    mobile: emp.mobile || emp.phone || '-',
    joinDate: emp.joinDate || emp.createdAt || '-',
    status: emp.status || 'inactive',
    avatar: emp.avatar || (emp.firstName?.[0] || 'U') + (emp.lastName?.[0] || ''),
  }));

  const monthCounts = list.reduce((acc, employee) => {
    const createdValue = employee.createdAt || employee.joinDate;
    const date = createdValue ? new Date(createdValue) : null;
    if (date && !Number.isNaN(date.getTime())) {
      const month = date.getMonth();
      acc[month] = (acc[month] || 0) + 1;
    }
    return acc;
  }, {});

  const chartData = monthlyStats.length > 0
    ? monthlyStats.map((stat) => ({
        month: stat.month,
        employee: Math.round(stat.averageAttendanceRate || 0),
        intern: Math.round(stat.averageWorkHours || 0),
      }))
    : monthLabels.map((month) => ({
        month,
        employee: 0,
        intern: 0,
      }));

  const filteredEmployees = list.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const styles = {
    container: {
      padding: '1.5rem',
      background: '#f8fafc',
      minHeight: '100vh',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      flexWrap: 'wrap',
      gap: '1rem',
    },
    welcomeSection: {
      display: 'flex',
      flexDirection: 'column',
    },
    welcomeText: {
      fontSize: '1.5rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    welcomeName: {
      color: '#8b5cf6',
    },
    breadcrumb: {
      fontSize: '0.875rem',
      color: '#9ca3af',
      margin: '0.25rem 0 0 0',
      display: 'flex',
      gap: '0.5rem',
    },
    breadcrumbLink: {
      color: '#9ca3af',
      textDecoration: 'none',
    },
    breadcrumbActive: {
      color: '#8b5cf6',
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    iconButton: {
      width: '40px',
      height: '40px',
      borderRadius: '10px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '1rem',
    },
    attendanceBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
    },
    addEmployeeBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1.25rem',
      background: '#8b5cf6',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#ffffff',
    },
    chartsRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 320px',
      gap: '1.5rem',
      marginBottom: '1.5rem',
    },
    chartCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    chartHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
    },
    chartTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    chartLegend: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.875rem',
      color: '#6b7280',
    },
    legendDot: (color) => ({
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      background: color,
    }),
    chartContainer: {
      position: 'relative',
      height: '200px',
    },
    performerCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    performerTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: '0 0 1.5rem 0',
    },
    performerList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
    },
    performerItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    },
    performerName: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
    },
    performerAvatar: (color) => ({
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: color || '#8b5cf6',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.875rem',
      fontWeight: '600',
      flexShrink: 0,
    }),
    progressBar: {
      height: '12px',
      background: '#f3f4f6',
      borderRadius: '6px',
      overflow: 'hidden',
    },
    progressFill: (score, color) => ({
      height: '100%',
      width: `${score}%`,
      background: color,
      borderRadius: '6px',
      transition: 'width 0.5s ease',
    }),
    progressLabels: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '0.75rem',
      color: '#9ca3af',
      marginTop: '0.75rem',
    },
    tableCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    tableHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    tableTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: '#f9fafb',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      width: '200px',
    },
    searchInput: {
      border: 'none',
      outline: 'none',
      fontSize: '0.875rem',
      color: '#1f2937',
      background: 'transparent',
      width: '100%',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    th: {
      textAlign: 'left',
      padding: '0.875rem 0.5rem',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: '#6b7280',
      borderBottom: '1px solid #f3f4f6',
    },
    td: {
      padding: '1rem 0.5rem',
      fontSize: '0.875rem',
      color: '#1f2937',
      borderBottom: '1px solid #f3f4f6',
    },
    employeeCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    avatar: (color) => ({
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '0.875rem',
    }),
    employeeInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    employeeName: {
      fontWeight: '500',
      color: '#1f2937',
    },
    employeeEmail: {
      fontSize: '0.8rem',
      color: '#9ca3af',
    },
    statusBadge: (color) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: color,
    }),
    statusDot: (color) => ({
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      background: color,
    }),
    actionBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '0.875rem',
      color: '#3b82f6',
      fontWeight: '500',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      transition: 'all 0.2s',
      ':hover': {
        background: '#eff6ff',
      },
    },
    deleteBtn: {
      background: '#fef2f2',
      border: '1px solid #fecaca',
      cursor: 'pointer',
      fontSize: '0.875rem',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      transition: 'all 0.2s',
      ':hover': {
        background: '#fee2e2',
        borderColor: '#ef4444',
      },
    },
    yAxis: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontSize: '0.75rem',
      color: '#9ca3af',
      paddingRight: '0.5rem',
    },
    xAxis: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '0.5rem',
      fontSize: '0.75rem',
      color: '#9ca3af',
      paddingLeft: '2rem',
    },
    tooltip: {
      position: 'absolute',
      background: '#1f2937',
      color: '#ffffff',
      padding: '0.75rem 1rem',
      borderRadius: '8px',
      fontSize: '0.75rem',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      pointerEvents: 'none',
      zIndex: 10,
      minWidth: '120px',
      transform: 'translateX(-50%)',
    },
    tooltipTitle: {
      fontWeight: '600',
      marginBottom: '0.5rem',
      borderBottom: '1px solid rgba(255,255,255,0.2)',
      paddingBottom: '0.35rem',
    },
    tooltipRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginTop: '0.35rem',
    },
    tooltipDot: (color) => ({
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: color,
    }),
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.45)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1200,
      padding: '1rem',
    },
    modalCard: {
      width: '100%',
      maxWidth: '760px',
      background: '#ffffff',
      borderRadius: '18px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 30px 60px rgba(15, 23, 42, 0.22)',
      overflow: 'hidden',
    },
    modalHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem 1.2rem',
      borderBottom: '1px solid #eef2f7',
      background: '#f8fafc',
    },
    modalTitle: {
      margin: 0,
      fontSize: '1rem',
      color: '#0f172a',
      fontWeight: 700,
    },
    modalBody: {
      padding: '1.1rem 1.2rem',
    },
    modalGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '0.85rem',
    },
    fieldWrap: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.35rem',
    },
    fieldLabel: {
      fontSize: '0.8rem',
      color: '#475569',
      fontWeight: 600,
    },
    fieldInput: {
      border: '1px solid #dbe3f0',
      borderRadius: '10px',
      padding: '0.65rem 0.75rem',
      outline: 'none',
      fontSize: '0.88rem',
      color: '#0f172a',
      background: '#ffffff',
    },
    fieldSelect: {
      border: '1px solid #dbe3f0',
      borderRadius: '10px',
      padding: '0.65rem 0.75rem',
      outline: 'none',
      fontSize: '0.88rem',
      color: '#0f172a',
      background: '#ffffff',
      cursor: 'pointer',
    },
    formError: {
      margin: '0.9rem 0 0 0',
      fontSize: '0.82rem',
      color: '#b91c1c',
      background: '#fee2e2',
      border: '1px solid #fecaca',
      borderRadius: '10px',
      padding: '0.7rem 0.85rem',
    },
    modalFooter: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '0.7rem',
      padding: '0.95rem 1.2rem',
      borderTop: '1px solid #eef2f7',
      background: '#ffffff',
    },
    secondaryBtn: {
      border: '1px solid #dbe3f0',
      background: '#ffffff',
      color: '#334155',
      borderRadius: '10px',
      padding: '0.55rem 0.95rem',
      fontWeight: 600,
      cursor: 'pointer',
    },
    primaryBtn: {
      border: 'none',
      background: '#7c3aed',
      color: '#ffffff',
      borderRadius: '10px',
      padding: '0.55rem 1rem',
      fontWeight: 700,
      cursor: 'pointer',
      boxShadow: '0 12px 22px rgba(124, 58, 237, 0.22)',
    },
  };

  return (
    <Layout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.welcomeSection}>
            <h1 style={styles.welcomeText}>
              Welcome back, <span style={styles.welcomeName}>{user?.firstName || 'User'}!</span>
            </h1>
            <p style={styles.breadcrumb}>
              <span style={styles.breadcrumbLink}>Home</span>
              <span>/</span>
              <span style={styles.breadcrumbLink}>Dashboard</span>
              <span>/</span>
              <span style={styles.breadcrumbActive}>Employees</span>
            </p>
          </div>
          <div style={styles.headerActions}>
            <button style={styles.iconButton}>🔍</button>
            <button style={styles.iconButton}>📅</button>
            <button style={styles.attendanceBtn}>
              <span>✅</span> Attendance
            </button>
            <button style={styles.addEmployeeBtn} onClick={openCreateEmployeeModal}>
              <span>+</span> Add Employee
            </button>
          </div>
        </div>
        {loading && <p>Loading employees...</p>}
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        {/* Charts Row */}
        <div style={styles.chartsRow}>
          {/* Performance Chart */}
          <div style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <h3 style={styles.chartTitle}>Monthly Attendance Overview</h3>
              <div style={styles.chartLegend}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#fbbf24')}></div>
                  <span>Attendance Rate</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span>Avg Work Hours</span>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: '#9ca3af' }}>⋮</button>
              </div>
            </div>
            <div style={styles.chartContainer}>
              <div style={styles.yAxis}>
                <span>70%</span>
                <span>40%</span>
                <span>25%</span>
                <span>0%</span>
              </div>
              {/* Tooltip */}
              {hoveredPoint !== null && (
                <div
                  style={{
                    ...styles.tooltip,
                    left: `calc(2rem + ${(hoveredPoint / (chartData.length - 1)) * 93.3}%)`,
                    top: '10px',
                  }}
                >
                  <div style={styles.tooltipTitle}>{chartData[hoveredPoint].month}</div>
                  <div style={styles.tooltipRow}>
                    <span style={styles.tooltipDot('#fbbf24')}></span>
                    <span>Attendance: {chartData[hoveredPoint].employee}%</span>
                  </div>
                  <div style={styles.tooltipRow}>
                    <span style={styles.tooltipDot('#8b5cf6')}></span>
                    <span>Work Hours: {chartData[hoveredPoint].intern}h</span>
                  </div>
                </div>
              )}
              <svg width="100%" height="200" viewBox="0 0 600 200" preserveAspectRatio="none" style={{ marginLeft: '2rem' }}>
                <defs>
                  <linearGradient id="employeeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.1" />
                  </linearGradient>
                  <linearGradient id="internGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                {/* Employee Area */}
                <path
                  d={generateAreaPath(chartData, 'employee', 70, 560, 180)}
                  fill="url(#employeeGradient)"
                />
                <path
                  d={generateLinePath(chartData, 'employee', 70, 560, 180)}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
                {/* Intern Area */}
                <path
                  d={generateAreaPath(chartData, 'intern', 70, 560, 180)}
                  fill="url(#internGradient)"
                />
                <path
                  d={generateLinePath(chartData, 'intern', 70, 560, 180)}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                />
                {/* Interactive Data Points */}
                {chartData.map((d, i) => {
                  const x = (i / (chartData.length - 1)) * 560;
                  const yEmployee = 180 - (d.employee / 70) * 180;
                  const yIntern = 180 - (d.intern / 70) * 180;
                  return (
                    <g key={i}>
                      {/* Hover area - invisible larger hitbox */}
                      <rect
                        x={x - 25}
                        y={0}
                        width={50}
                        height={200}
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredPoint(i)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      {/* Vertical line on hover */}
                      {hoveredPoint === i && (
                        <line
                          x1={x}
                          y1={0}
                          x2={x}
                          y2={180}
                          stroke="#e5e7eb"
                          strokeWidth="1"
                          strokeDasharray="4,4"
                        />
                      )}
                      {/* Employee point */}
                      <circle
                        cx={x}
                        cy={yEmployee}
                        r={hoveredPoint === i ? 6 : 4}
                        fill="#fbbf24"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{ 
                          cursor: 'pointer',
                          transition: 'r 0.15s ease',
                          opacity: hoveredPoint === null || hoveredPoint === i ? 1 : 0.5
                        }}
                        onMouseEnter={() => setHoveredPoint(i)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      {/* Intern point */}
                      <circle
                        cx={x}
                        cy={yIntern}
                        r={hoveredPoint === i ? 6 : 4}
                        fill="#8b5cf6"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{ 
                          cursor: 'pointer',
                          transition: 'r 0.15s ease',
                          opacity: hoveredPoint === null || hoveredPoint === i ? 1 : 0.5
                        }}
                        onMouseEnter={() => setHoveredPoint(i)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
            <div style={styles.xAxis}>
              {chartData.map((d, i) => (
                <span key={i}>{d.month}</span>
              ))}
            </div>
          </div>

          {/* Top Performers */}
          <div style={styles.performerCard}>
            <h3 style={styles.performerTitle}>Top 3 Employee by Performance</h3>
            <div style={styles.performerList}>
              {statsLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Loading...</div>
              ) : topPerformers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>No data available</div>
              ) : (
                topPerformers.map((performer, index) => (
                  <div key={performer.employeeId || index} style={styles.performerItem}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                      <div style={styles.performerAvatar(getAvatarColor(performer.name))}>
                        {performer.avatar || performer.name?.charAt(0) || '?'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={styles.performerName}>{performer.name}</span>
                          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: index === 0 ? '#8b5cf6' : index === 1 ? '#fbbf24' : '#a855f7' }}>
                            {Math.round(performer.performanceScore || 0)}%
                          </span>
                        </div>
                        <div style={styles.progressBar}>
                          <div style={styles.progressFill(
                            performer.performanceScore || 0,
                            index === 0 ? '#8b5cf6' : index === 1 ? '#fbbf24' : '#a855f7'
                          )}></div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                          Present: {performer.daysPresent} days | Absent: {performer.daysAbsent} | Leave: {performer.daysOnLeave}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div style={styles.progressLabels}>
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Employees Table */}
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.tableTitle}>Employees List</h3>
            <div style={styles.searchBox}>
              <span style={{ color: '#9ca3af' }}>🔍</span>
              <input
                type="text"
                placeholder="Search here"
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>
                  <input type="checkbox" />
                </th>
                <th style={styles.th}>Full Name & Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Mobile Number</th>
                <th style={styles.th}>Join Date</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} style={{ cursor: 'pointer' }} className="table-row">
                  <td style={styles.td}>
                    <input type="checkbox" />
                  </td>
                  <td style={styles.td}>
                    <div style={styles.employeeCell}>
                      <div style={styles.avatar(getAvatarColor(employee.name))}>
                        {employee.avatar}
                      </div>
                      <div style={styles.employeeInfo}>
                        <span style={styles.employeeName}>{employee.name}</span>
                        <span style={styles.employeeEmail}>{employee.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>{employee.role}</td>
                  <td style={styles.td}>{employee.department}</td>
                  <td style={styles.td}>{employee.mobile}</td>
                  <td style={styles.td}>{employee.joinDate}</td>
                  <td style={styles.td}>
                    <span style={styles.statusBadge(getStatusColor(employee.status))}>
                      <span style={styles.statusDot(getStatusColor(employee.status))}></span>
                      {employee.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button style={styles.actionBtn} onClick={() => openEditEmployeeModal(employee)}>Edit</button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDeleteEmployee(employee)}
                        title="Delete Employee"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showEmployeeModal && (
        <div style={styles.modalOverlay} onClick={closeEmployeeModal}>
          <div style={styles.modalCard} onClick={(event) => event.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editingEmployeeId ? 'Edit Employee' : 'Add Employee'}</h3>
              <button style={styles.secondaryBtn} onClick={closeEmployeeModal}>Close</button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.modalGrid}>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>First Name *</span>
                  <input
                    style={styles.fieldInput}
                    value={employeeForm.firstName}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, firstName: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Last Name *</span>
                  <input
                    style={styles.fieldInput}
                    value={employeeForm.lastName}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, lastName: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Email *</span>
                  <input
                    type="email"
                    style={styles.fieldInput}
                    value={employeeForm.email}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Mobile</span>
                  <input
                    style={styles.fieldInput}
                    value={employeeForm.mobile}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, mobile: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Role *</span>
                  <select
                    style={styles.fieldSelect}
                    value={employeeForm.role}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, role: event.target.value }))}
                  >
                    <option value="employee">Employee</option>
                    <option value="hr">HR</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Department *</span>
                  <input
                    style={styles.fieldInput}
                    value={employeeForm.department}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, department: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Designation</span>
                  <input
                    style={styles.fieldInput}
                    value={employeeForm.designation}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, designation: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Join Date *</span>
                  <input
                    type="date"
                    style={styles.fieldInput}
                    value={employeeForm.joinDate}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, joinDate: event.target.value }))}
                  />
                </label>
                <label style={styles.fieldWrap}>
                  <span style={styles.fieldLabel}>Status</span>
                  <select
                    style={styles.fieldSelect}
                    value={employeeForm.status}
                    onChange={(event) => setEmployeeForm((prev) => ({ ...prev, status: event.target.value }))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="onboarding">Onboarding</option>
                  </select>
                </label>
              </div>
              {formError && <p style={styles.formError}>{formError}</p>}
            </div>
            <div style={styles.modalFooter}>
              <button style={styles.secondaryBtn} onClick={closeEmployeeModal} disabled={saving}>Cancel</button>
              <button style={styles.primaryBtn} onClick={handleEmployeeFormSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingEmployeeId ? 'Update Employee' : 'Create Employee'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .table-row:hover {
            background: #fafafa;
          }
          button:hover {
            opacity: 0.9;
          }
        `}
      </style>
    </Layout>
  );
};

export default Employee;
