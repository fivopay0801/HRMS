import { useState } from 'react';
import Layout from '../../Components/Layout';

const Employee = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const employees = [
    { id: 1, name: 'Floyd Miles', email: 'floydmiles@pagedone.io', role: 'UI Designer', department: 'Product design', mobile: '+12 3456 7890', joinDate: 'Jun. 24, 2023', status: 'Active', avatar: 'FM' },
    { id: 2, name: 'Savannah Nguyen', email: 'savannahng@pagedone.io', role: 'Web Developer', department: 'Programmer', mobile: '+12 3456 7890', joinDate: 'Feb. 23, 2023', status: 'Inactive', avatar: 'SN' },
    { id: 3, name: 'Cameron Williamson', email: 'cameron@pagedone.io', role: 'Project Manager', department: 'Human Resource', mobile: '+12 3456 7890', joinDate: 'Oct. 23, 2023', status: 'Onboarding', avatar: 'CW' },
    { id: 4, name: 'Darrell Steward', email: 'darrellstew@pagedone.io', role: 'UX Researcher', department: 'Product Design', mobile: '+12 3456 7890', joinDate: 'Jul. 12, 2023', status: 'Inactive', avatar: 'DS' },
    { id: 5, name: 'Stive Bran', email: 'Stivebran@pagedone.io', role: 'UI Designer', department: 'Engineering', mobile: '+12 3456 7890', joinDate: 'Sep. 29, 2023', status: 'Active', avatar: 'LB' },
    { id: 6, name: 'Alfred Frook', email: 'alfredfrook@pagedone.io', role: 'Web Developer', department: 'Design', mobile: '+12 3456 7890', joinDate: 'Dec. 02, 2023', status: 'Active', avatar: 'AF' },
    { id: 7, name: 'Biren Singh', email: 'alfredfrook@pagedone.io', role: 'Project Manager', department: 'Design', mobile: '+12 3456 7890', joinDate: 'Dec. 02, 2023', status: 'Active', avatar: 'BS' },
  ];

  const topPerformers = [
    { name: 'Floyd Miles', score: 85 },
    { name: 'Savannah Nguyen', score: 78 },
    { name: 'Cameron Williamson', score: 65 },
  ];

  // Chart data for area chart
  const chartData = [
    { month: 'Jan', employee: 25, intern: 15 },
    { month: 'Feb', employee: 30, intern: 20 },
    { month: 'Mar', employee: 35, intern: 28 },
    { month: 'Apr', employee: 32, intern: 25 },
    { month: 'May', employee: 28, intern: 22 },
    { month: 'Jun', employee: 35, intern: 30 },
    { month: 'Jul', employee: 30, intern: 25 },
    { month: 'Aug', employee: 32, intern: 28 },
    { month: 'Sep', employee: 38, intern: 32 },
    { month: 'Oct', employee: 42, intern: 35 },
    { month: 'Nov', employee: 35, intern: 28 },
    { month: 'Dec', employee: 30, intern: 22 },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return '#22c55e';
      case 'Inactive': return '#ef4444';
      case 'Onboarding': return '#f59e0b';
      default: return '#6b7280';
    }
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

  const filteredEmployees = employees.filter(emp => 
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
      fontSize: '1.25rem',
      color: '#9ca3af',
      padding: '0.25rem',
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
            <button style={styles.addEmployeeBtn}>
              <span>+</span> Add Employee
            </button>
          </div>
        </div>

        {/* Charts Row */}
        <div style={styles.chartsRow}>
          {/* Performance Chart */}
          <div style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <h3 style={styles.chartTitle}>Over all Employee Performance</h3>
              <div style={styles.chartLegend}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#fbbf24')}></div>
                  <span>Employee</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span>Intern</span>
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
                    <span>Employee: {chartData[hoveredPoint].employee}%</span>
                  </div>
                  <div style={styles.tooltipRow}>
                    <span style={styles.tooltipDot('#8b5cf6')}></span>
                    <span>Intern: {chartData[hoveredPoint].intern}%</span>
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
              {topPerformers.map((performer, index) => (
                <div key={index} style={styles.performerItem}>
                  <span style={styles.performerName}>{performer.name}</span>
                  <div style={styles.progressBar}>
                    <div style={styles.progressFill(
                      performer.score,
                      index === 0 ? '#8b5cf6' : index === 1 ? '#fbbf24' : '#a855f7'
                    )}></div>
                  </div>
                </div>
              ))}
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
                    <button style={styles.actionBtn}>⋮</button>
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

export default Employee;
