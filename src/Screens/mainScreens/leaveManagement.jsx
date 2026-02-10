import { useState } from 'react';
import Layout from '../../Components/Layout';

const LeaveManagement = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const employees = [
    { id: 1, name: 'Floyd Miles', email: 'floydmiles@pagedone.io', department: 'Design', leaveType: 'Personal Leave', startDate: 'Jun. 24, 2024', endDate: 'Jun. 27, 2024', status: 'pending', avatar: 'FM' },
    { id: 2, name: 'Savannah Nguyen', email: 'savannahng@pagedone.io', department: 'Research', leaveType: 'Sick Leave', startDate: 'Feb. 22, 2024', endDate: 'Feb. 23, 2024', status: 'pending', avatar: 'SN' },
    { id: 3, name: 'Cameron Williamson', email: 'cameron@pagedone.io', department: 'Development', leaveType: 'Sick Leave', startDate: 'Oct. 12, 2024', endDate: 'Oct. 16, 2024', status: 'pending', avatar: 'CW' },
    { id: 4, name: 'Darrell Steward', email: 'darrellstew@pagedone.io', department: 'AI & ML', leaveType: 'Casual Leave', startDate: 'Jul. 08, 2024', endDate: 'Jul. 14, 2024', status: 'pending', avatar: 'DS' },
    { id: 5, name: 'Biren Singh', email: 'birensingh@pagedone.io', department: 'AI & ML', leaveType: 'Casual Leave', startDate: 'Jul. 02, 2024', endDate: 'Jul. 04, 2024', status: 'pending', avatar: 'BS' },
    { id: 6, name: 'Stive Bran', email: 'Stivebran@pagedone.io', department: 'Design', leaveType: 'Personal Leave', startDate: 'Jul. 10, 2024', endDate: 'Jul. 12, 2024', status: 'pending', avatar: 'LB' },
  ];

  const chartData = [
    { month: 'Jan', employee: 25, intern: 15 },
    { month: 'Feb', employee: 28, intern: 18 },
    { month: 'Mar', employee: 32, intern: 22 },
    { month: 'Apr', employee: 35, intern: 25 },
    { month: 'May', employee: 40, intern: 30 },
    { month: 'Jun', employee: 45, intern: 35 },
    { month: 'Jul', employee: 55, intern: 42 },
    { month: 'Aug', employee: 70, intern: 50 },
    { month: 'Sep', employee: 75, intern: 55 },
    { month: 'Oct', employee: 65, intern: 48 },
    { month: 'Nov', employee: 55, intern: 40 },
    { month: 'Dec', employee: 45, intern: 32 },
  ];

  const leaveTrackerData = [
    { month: 'Jan', paid: 15, sick: 8, casual: 5 },
    { month: 'Feb', paid: 18, sick: 10, casual: 6 },
    { month: 'Mar', paid: 20, sick: 12, casual: 8 },
    { month: 'Apr', paid: 35, sick: 15, casual: 10 },
    { month: 'May', paid: 25, sick: 12, casual: 8 },
    { month: 'Jun', paid: 22, sick: 10, casual: 7 },
    { month: 'Jul', paid: 28, sick: 14, casual: 9 },
  ];

  const getAvatarColor = (name) => {
    const colors = ['#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const generateLinePath = (data, key, maxValue, width, height) => {
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (d[key] / maxValue) * height;
      return `${x},${y}`;
    });
    return `M${points.join(' L')}`;
  };

  const generateAreaPath = (data, key, maxValue, width, height) => {
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (d[key] / maxValue) * height;
      return `${x},${y}`;
    });
    return `M0,${height} L${points.join(' L')} L${width},${height} Z`;
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.leaveType.toLowerCase().includes(searchQuery.toLowerCase())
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
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    legendDot: (color) => ({
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: color,
    }),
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
    barChartContainer: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: '150px',
      gap: '0.5rem',
      marginBottom: '0.75rem',
    },
    stackedBar: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      flex: 1,
    },
    barStack: {
      display: 'flex',
      flexDirection: 'column-reverse',
      width: '28px',
      borderRadius: '4px',
      overflow: 'hidden',
    },
    barSegment: (height, color) => ({
      height: `${height}px`,
      background: color,
    }),
    barLabel: {
      fontSize: '0.7rem',
      color: '#9ca3af',
    },
    barTooltip: {
      position: 'absolute',
      top: '-35px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#1f2937',
      color: '#ffffff',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      fontSize: '0.75rem',
      whiteSpace: 'nowrap',
    },
    legendRow: {
      display: 'flex',
      justifyContent: 'center',
      gap: '1.5rem',
      marginTop: '1rem',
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
    approveBtn: {
      padding: '0.5rem 1rem',
      background: '#8b5cf6',
      border: 'none',
      borderRadius: '6px',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: '#ffffff',
      cursor: 'pointer',
    },
    rejectBtn: {
      width: '32px',
      height: '32px',
      borderRadius: '6px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      color: '#9ca3af',
    },
    actionsCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    yAxisLabels: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    xAxisLabels: {
      display: 'flex',
      justifyContent: 'space-between',
      paddingLeft: '2.5rem',
      fontSize: '0.75rem',
      color: '#9ca3af',
      marginTop: '0.5rem',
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
              <span style={styles.breadcrumbActive}>Leaves</span>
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

        {/* Charts Row */}
        <div style={styles.chartsRow}>
          {/* Leave Chart */}
          <div style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <h3 style={styles.chartTitle}>Employee Leave Each Months</h3>
              <div style={styles.chartLegend}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span>Employee</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#e9d5ff')}></div>
                  <span>Intern</span>
                </div>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
              </div>
            </div>
            <div style={{ position: 'relative', height: '200px', paddingLeft: '2.5rem' }}>
              <div style={styles.yAxisLabels}>
                <span>100%</span>
                <span>70%</span>
                <span>40%</span>
                <span>25%</span>
                <span>0%</span>
              </div>
              <svg width="100%" height="180" viewBox="0 0 600 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="leaveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path
                  d={generateAreaPath(chartData, 'employee', 100, 580, 170)}
                  fill="url(#leaveGradient)"
                />
                <path
                  d={generateLinePath(chartData, 'employee', 100, 580, 170)}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                />
                {/* Highlight point */}
                <circle cx={`${(8 / 11) * 580}`} cy={`${170 - (75 / 100) * 170}`} r="6" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" />
              </svg>
            </div>
            <div style={styles.xAxisLabels}>
              {chartData.map((d, i) => (
                <span key={i}>{d.month}</span>
              ))}
            </div>
          </div>

          {/* Leave Tracker */}
          <div style={styles.trackerCard}>
            <div style={styles.trackerHeader}>
              <h3 style={styles.trackerTitle}>Employee Leave Tracker</h3>
              <button style={styles.todayBtn}>Today 📅</button>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={styles.barChartContainer}>
                {leaveTrackerData.map((data, index) => {
                  const total = data.paid + data.sick + data.casual;
                  const maxHeight = 120;
                  const scale = maxHeight / 60;
                  return (
                    <div key={index} style={{ ...styles.stackedBar, position: 'relative' }}>
                      {index === 3 && (
                        <div style={styles.barTooltip}>$20,192</div>
                      )}
                      <div style={styles.barStack}>
                        <div style={styles.barSegment(data.paid * scale, '#8b5cf6')}></div>
                        <div style={styles.barSegment(data.sick * scale, '#fbbf24')}></div>
                        <div style={styles.barSegment(data.casual * scale, '#22d3d8')}></div>
                      </div>
                      <span style={styles.barLabel}>{data.month}</span>
                    </div>
                  );
                })}
              </div>
              <div style={styles.legendRow}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span>Paid Leave</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#fbbf24')}></div>
                  <span>Sick Leave</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#22d3d8')}></div>
                  <span>Casual Leave</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employees Table */}
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.tableTitle}>Employees Attendaces</h3>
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
                <th style={styles.th}><input type="checkbox" /></th>
                <th style={styles.th}>Full Name & Email</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Leave Type</th>
                <th style={styles.th}>Start Date</th>
                <th style={styles.th}>End Date</th>
                <th style={styles.th}>Status</th>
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
                  <td style={styles.td}>{employee.leaveType}</td>
                  <td style={styles.td}>{employee.startDate}</td>
                  <td style={styles.td}>{employee.endDate}</td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button style={styles.approveBtn}>Approve</button>
                      <button style={styles.rejectBtn}>×</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default LeaveManagement;
