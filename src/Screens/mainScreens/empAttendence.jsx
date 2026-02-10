import { useState } from 'react';
import Layout from '../../Components/Layout';

const EmpAttendence = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const employees = [
    { id: 1, name: 'Floyd Miles', email: 'floydmiles@pagedone.io', department: 'Design', joinDate: 'Jun. 24, 2023', status: 'Present', avatar: 'FM' },
    { id: 2, name: 'Savannah Nguyen', email: 'savannahng@pagedone.io', department: 'Research', joinDate: 'Feb. 23, 2023', status: 'On Leave', avatar: 'SN' },
    { id: 3, name: 'Cameron Williamson', email: 'cameron@pagedone.io', department: 'Development', joinDate: 'Oct. 23, 2023', status: 'Intern', avatar: 'CW' },
    { id: 4, name: 'Darrell Steward', email: 'darrellstew@pagedone.io', department: 'AI & ML', joinDate: 'Jul. 12, 2023', status: 'Present', avatar: 'DS' },
  ];

  const employeesOnLeave = [
    { id: 1, name: 'Emily Johnson', type: 'Personal Leave', daysLeft: 1, avatar: 'EJ' },
    { id: 2, name: 'Wyatt Turner', type: 'Paid Leave', daysLeft: 3, avatar: 'WT' },
    { id: 3, name: 'Jackson Bennett', type: 'Personal Leave', daysLeft: 5, avatar: 'JB' },
    { id: 4, name: 'Olivia Carter', type: 'Casual Leave', daysLeft: 2, avatar: 'OC' },
    { id: 5, name: 'Ethan Miller', type: 'Personal Leave', daysLeft: 4, avatar: 'EM' },
    { id: 6, name: 'Henry Foster', type: 'Personal Leave', daysLeft: 6, avatar: 'HF' },
  ];

  const hourlyData = [
    { time: '9 AM', value: 45 },
    { time: '10 AM', value: 55 },
    { time: '11 AM', value: 70 },
    { time: '12 PM', value: 65 },
    { time: '1 PM', value: 50 },
    { time: '2 PM', value: 60 },
    { time: '3 PM', value: 75 },
    { time: '4 PM', value: 68 },
    { time: '5 PM', value: 55 },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return '#22c55e';
      case 'On Leave': return '#f59e0b';
      case 'Intern': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const getAvatarColor = (name) => {
    const colors = ['#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'present') return matchesSearch && emp.status === 'Present';
    if (activeTab === 'leave') return matchesSearch && emp.status === 'On Leave';
    return matchesSearch;
  });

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
    mainGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 300px',
      gap: '1.5rem',
    },
    leftColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
    },
    rightColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
    },
    statsRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1rem',
    },
    statCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    statHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem',
    },
    statTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    statValue: {
      fontSize: '2.5rem',
      fontWeight: '700',
      color: '#1f2937',
      margin: 0,
    },
    statLabel: {
      fontSize: '0.875rem',
      color: '#6b7280',
      margin: '0.25rem 0 0 0',
    },
    statPercentage: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    percentageValue: {
      fontSize: '2rem',
      fontWeight: '700',
      color: '#1f2937',
    },
    percentageChange: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#22c55e',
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
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    legendDot: (color) => ({
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: color,
    }),
    barChartContainer: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: '180px',
      padding: '0 0.5rem',
      position: 'relative',
    },
    barWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      flex: 1,
    },
    bar: (height, isHighlighted) => ({
      width: '32px',
      height: `${height}%`,
      background: isHighlighted ? '#8b5cf6' : '#e9d5ff',
      borderRadius: '4px 4px 0 0',
      position: 'relative',
      transition: 'all 0.3s ease',
    }),
    barTooltip: {
      position: 'absolute',
      top: '-30px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#1f2937',
      color: '#ffffff',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      fontSize: '0.75rem',
      whiteSpace: 'nowrap',
    },
    barLabel: {
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    yAxisLabels: {
      position: 'absolute',
      left: '-2rem',
      top: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    trackerCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    trackerHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
    },
    trackerTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    todayBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.375rem 0.75rem',
      background: '#f3f4f6',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.8rem',
      color: '#6b7280',
      cursor: 'pointer',
    },
    circularProgress: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1rem 0',
    },
    circleContainer: {
      position: 'relative',
      width: '140px',
      height: '140px',
    },
    circleText: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
    },
    circlePercentage: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: '#1f2937',
      display: 'block',
    },
    circleLabel: {
      fontSize: '0.75rem',
      color: '#6b7280',
    },
    departmentSelector: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginTop: '1rem',
    },
    deptBtn: {
      width: '32px',
      height: '32px',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.875rem',
      color: '#6b7280',
    },
    deptName: {
      flex: 1,
      textAlign: 'center',
      padding: '0.5rem 1rem',
      background: '#f3f4f6',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
    },
    leaveCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    leaveHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    leaveTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    seeAllBtn: {
      padding: '0.375rem 0.75rem',
      background: '#f3f4f6',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.8rem',
      color: '#6b7280',
      cursor: 'pointer',
    },
    leaveList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    leaveItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    leaveAvatar: (color) => ({
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '0.8rem',
    }),
    leaveInfo: {
      flex: 1,
    },
    leaveName: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
      margin: 0,
    },
    leaveType: {
      fontSize: '0.75rem',
      color: '#9ca3af',
      margin: 0,
    },
    leaveDays: {
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#ef4444',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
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
      flexWrap: 'wrap',
      gap: '1rem',
    },
    tableTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    tabsContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    tab: (isActive) => ({
      padding: '0.5rem 1rem',
      background: isActive ? '#8b5cf6' : '#f3f4f6',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: isActive ? '#ffffff' : '#6b7280',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
    filterBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.8rem',
      color: '#6b7280',
      cursor: 'pointer',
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
      fontSize: '0.8rem',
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
      fontSize: '1.25rem',
      color: '#9ca3af',
    },
  };

  return (
    <Layout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.welcomeSection}>
            <h1 style={styles.welcomeText}>
              Welcome back, <span style={styles.welcomeName}>Aryan!</span>
            </h1>
            <p style={styles.breadcrumb}>
              <span>Home</span>
              <span>/</span>
              <span>Dashboard</span>
              <span>/</span>
              <span style={styles.breadcrumbActive}>Attendances</span>
            </p>
          </div>
          <div style={styles.headerActions}>
            <button style={styles.iconButton}>🔍</button>
            <button style={styles.iconButton}>📅</button>
            <button style={styles.attendanceBtn}>
              <span>📋</span> Attendance
            </button>
            <button style={styles.addEmployeeBtn}>
              <span>+</span> Add Employee
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div style={styles.mainGrid}>
          {/* Left Column */}
          <div style={styles.leftColumn}>
            {/* Stats Row */}
            <div style={styles.statsRow}>
              <div style={styles.statCard}>
                <div style={styles.statHeader}>
                  <h3 style={styles.statTitle}>Today's Attendances</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
                <p style={styles.statValue}>980</p>
                <p style={styles.statLabel}>Employees in Building</p>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statHeader}>
                  <h3 style={styles.statTitle}>Today's Performance</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
                <div style={styles.statPercentage}>
                  <span style={styles.percentageValue}>91.5%</span>
                  <span style={styles.percentageChange}>↑ 30%</span>
                </div>
                <p style={styles.statLabel}>Vs. Yesterday</p>
              </div>
            </div>

            {/* Performance Chart */}
            <div style={styles.chartCard}>
              <div style={styles.chartHeader}>
                <h3 style={styles.chartTitle}>Employee Performance</h3>
                <div style={styles.chartLegend}>
                  <div style={styles.legendItem}>
                    <div style={styles.legendDot('#8b5cf6')}></div>
                    <span>Today</span>
                  </div>
                  <div style={styles.legendItem}>
                    <div style={styles.legendDot('#e9d5ff')}></div>
                    <span>Yesterday</span>
                  </div>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
              </div>
              <div style={{ position: 'relative', paddingLeft: '2.5rem' }}>
                <div style={styles.yAxisLabels}>
                  <span>100%</span>
                  <span>70%</span>
                  <span>40%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>
                <div style={styles.barChartContainer}>
                  {hourlyData.map((data, index) => (
                    <div key={index} style={styles.barWrapper}>
                      <div style={styles.bar(data.value, index === 2)}>
                        {index === 2 && (
                          <div style={styles.barTooltip}>Avg 6.8%</div>
                        )}
                      </div>
                      <span style={styles.barLabel}>{data.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Employees Table */}
            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h3 style={styles.tableTitle}>Employees Attendances</h3>
                <div style={styles.tabsContainer}>
                  <button style={styles.tab(activeTab === 'all')} onClick={() => setActiveTab('all')}>Tab CTA</button>
                  <button style={styles.tab(activeTab === 'present')} onClick={() => setActiveTab('present')}>Present</button>
                  <button style={styles.tab(activeTab === 'leave')} onClick={() => setActiveTab('leave')}>On Leave</button>
                  <button style={styles.filterBtn}>
                    <span>⚙️</span> Filter
                  </button>
                </div>
              </div>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}><input type="checkbox" /></th>
                    <th style={styles.th}>Full Name & Email</th>
                    <th style={styles.th}>Department</th>
                    <th style={styles.th}>Join Date</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="table-row">
                      <td style={styles.td}><input type="checkbox" /></td>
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
                      <td style={styles.td}>{employee.department}</td>
                      <td style={styles.td}>{employee.joinDate}</td>
                      <td style={styles.td}>
                        <span style={styles.statusBadge(getStatusColor(employee.status))}>
                          <span style={styles.statusDot(getStatusColor(employee.status))}></span>
                          {employee.status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button style={styles.actionBtn}>⋮</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div style={styles.rightColumn}>
            {/* Attendance Tracker */}
            <div style={styles.trackerCard}>
              <div style={styles.trackerHeader}>
                <h3 style={styles.trackerTitle}>Attendance Tracker</h3>
                <button style={styles.todayBtn}>Today 📅</button>
              </div>
              <div style={styles.circularProgress}>
                <div style={styles.circleContainer}>
                  <svg width="140" height="140" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r="60" fill="none" stroke="#f3f4f6" strokeWidth="12" />
                    <circle
                      cx="70"
                      cy="70"
                      r="60"
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="12"
                      strokeDasharray={`${0.8 * 2 * Math.PI * 60} ${2 * Math.PI * 60}`}
                      strokeLinecap="round"
                      transform="rotate(-90 70 70)"
                    />
                  </svg>
                  <div style={styles.circleText}>
                    <span style={styles.circlePercentage}>80%</span>
                    <span style={styles.circleLabel}>Present Employees</span>
                  </div>
                </div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '1rem 0 0.5rem 0' }}>Department of Employees</p>
                <div style={styles.departmentSelector}>
                  <button style={styles.deptBtn}>‹</button>
                  <div style={styles.deptName}>Product Design</div>
                  <button style={styles.deptBtn}>›</button>
                </div>
              </div>
            </div>

            {/* Employees on Leave */}
            <div style={styles.leaveCard}>
              <div style={styles.leaveHeader}>
                <h3 style={styles.leaveTitle}>Employee on leaves</h3>
                <button style={styles.seeAllBtn}>See all</button>
              </div>
              <div style={styles.leaveList}>
                {employeesOnLeave.map((emp) => (
                  <div key={emp.id} style={styles.leaveItem}>
                    <div style={styles.leaveAvatar(getAvatarColor(emp.name))}>
                      {emp.avatar}
                    </div>
                    <div style={styles.leaveInfo}>
                      <p style={styles.leaveName}>{emp.name}</p>
                      <p style={styles.leaveType}>{emp.type}</p>
                    </div>
                    <div style={styles.leaveDays}>
                      <span>↓</span> {emp.daysLeft} Days left
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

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

export default EmpAttendence;
