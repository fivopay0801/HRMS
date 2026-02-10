import { useState } from 'react';
import Layout from '../../Components/Layout';

const Taxasion = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const employees = [
    { id: 1, name: 'Floyd Miles', email: 'floydmiles@pagedone.io', department: 'Design', period: '3/08/2024 - 4/09/2024', periodType: 'Monthly', endDate: 'Jun. 27, 2024', salary: '$800', salaryType: 'Fix Amount', status: 'In Progress', avatar: 'FM' },
    { id: 2, name: 'Savannah Nguyen', email: 'savannahng@pagedone.io', department: 'Research', period: '13/08/2024 - 19/08/2024', periodType: 'Weekly', endDate: 'Feb. 23, 2024', salary: '$18.00/hr', salaryType: 'Hourly', status: 'Pending', avatar: 'SN' },
    { id: 3, name: 'Cameron Williamson', email: 'cameron@pagedone.io', department: 'Development', period: '3/08/2024 - 4/09/2024', periodType: 'Monthly', endDate: 'Oct. 16, 2024', salary: '$800', salaryType: 'Fix Amount', status: 'Completed', avatar: 'CW' },
    { id: 4, name: 'Darrell Steward', email: 'darrellstew@pagedone.io', department: 'AI & ML', period: '3/08/2024 - 4/09/2024', periodType: 'Monthly', endDate: 'Jul. 14, 2024', salary: '$10.00/hr', salaryType: 'Hourly', status: 'Pending', avatar: 'DS' },
    { id: 5, name: 'Biren Singh', email: 'birensingh@pagedone.io', department: 'AI & ML', period: '13/08/2024 - 19/08/2024', periodType: 'Weekly', endDate: 'Jul. 04, 2024', salary: '$20.00/hr', salaryType: 'Hourly', status: 'Completed', avatar: 'BS' },
    { id: 6, name: 'Stive Bran', email: 'Stivebran@pagedone.io', department: 'Design', period: '13/08/2024 - 19/08/2024', periodType: 'Weekly', endDate: 'Jul. 12, 2024', salary: '$800', salaryType: 'Fix Amount', status: 'Completed', avatar: 'LB' },
  ];

  const paymentData = {
    total: 1035,
    paid: 62,
    pending: 15,
    unpaid: 23,
  };

  const cashFlowData = [
    { date: 'Jan 21', revenue: 45, expenses: 30 },
    { date: 'Jan 22', revenue: 55, expenses: 35 },
    { date: 'Jan 23', revenue: 50, expenses: 40 },
    { date: 'Jan 24', revenue: 65, expenses: 45 },
    { date: 'Jan 25', revenue: 70, expenses: 50 },
  ];

  const salaryTrackerData = [
    { day: 'Mon', value: 55 },
    { day: 'Tue', value: 45 },
    { day: 'Wed', value: 60 },
    { day: 'Thu', value: 50 },
    { day: 'Fri', value: 85 },
    { day: 'Sat', value: 70 },
    { day: 'Sun', value: 40 },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return '#22c55e';
      case 'Pending': return '#f59e0b';
      case 'In Progress': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const getAvatarColor = (name) => {
    const colors = ['#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Generate line path for cash flow
  const generateLinePath = (data, key, maxValue, width, height, offsetX = 0) => {
    const points = data.map((d, i) => {
      const x = offsetX + (i / (data.length - 1)) * (width - offsetX * 2);
      const y = height - (d[key] / maxValue) * height;
      return `${x},${y}`;
    });
    return `M${points.join(' L')}`;
  };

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
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '1rem',
      marginBottom: '1.5rem',
    },
    card: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    cardTitle: {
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
    donutContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '1.5rem',
    },
    donutChart: {
      position: 'relative',
      width: '140px',
      height: '140px',
    },
    donutCenter: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
    },
    donutValue: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: '#1f2937',
      display: 'block',
    },
    donutLabel: {
      fontSize: '0.7rem',
      color: '#6b7280',
    },
    donutLegend: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    legendDot: (color) => ({
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      background: color,
    }),
    legendText: {
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    legendValue: {
      fontWeight: '600',
      color: '#1f2937',
    },
    optimizeNote: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem',
      background: '#f0fdf4',
      borderRadius: '8px',
      marginTop: '1rem',
    },
    noteIcon: {
      color: '#22c55e',
      fontSize: '1rem',
    },
    noteText: {
      fontSize: '0.8rem',
      color: '#1f2937',
    },
    noteSubtext: {
      fontSize: '0.75rem',
      color: '#6b7280',
    },
    cashFlowChart: {
      height: '120px',
      position: 'relative',
      marginTop: '1rem',
    },
    comparisonLabel: {
      fontSize: '0.875rem',
      color: '#6b7280',
      marginBottom: '0.5rem',
    },
    comparisonLegend: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      marginBottom: '0.5rem',
    },
    salaryCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      border: '1px solid #f3f4f6',
    },
    barChart: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: '100px',
      gap: '0.5rem',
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
      width: '24px',
      height: `${height}%`,
      background: isHighlighted ? '#8b5cf6' : '#fbbf24',
      borderRadius: '4px 4px 0 0',
      position: 'relative',
    }),
    barLabel: {
      fontSize: '0.7rem',
      color: '#9ca3af',
    },
    barTooltip: {
      position: 'absolute',
      top: '-25px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#1f2937',
      color: '#ffffff',
      padding: '0.2rem 0.4rem',
      borderRadius: '4px',
      fontSize: '0.65rem',
      whiteSpace: 'nowrap',
    },
    yAxisLabels: {
      position: 'absolute',
      right: 0,
      top: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontSize: '0.65rem',
      color: '#9ca3af',
    },
    totalAmount: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: '1rem',
      paddingTop: '1rem',
      borderTop: '1px solid #f3f4f6',
    },
    amountLabel: {
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    amountValue: {
      fontSize: '1.25rem',
      fontWeight: '700',
      color: '#1f2937',
    },
    amountLegend: {
      display: 'flex',
      gap: '1rem',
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
    periodInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    periodDate: {
      fontWeight: '500',
      color: '#1f2937',
    },
    periodType: {
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    salaryInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    salaryValue: {
      fontWeight: '500',
      color: '#1f2937',
    },
    salaryType: {
      fontSize: '0.75rem',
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
  };

  // Calculate donut chart segments
  const totalPercent = paymentData.paid + paymentData.pending + paymentData.unpaid;
  const paidAngle = (paymentData.paid / totalPercent) * 360;
  const pendingAngle = (paymentData.pending / totalPercent) * 360;
  const unpaidAngle = (paymentData.unpaid / totalPercent) * 360;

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
              <span style={styles.breadcrumbActive}>Payroll</span>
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
          {/* Payment Status */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}>Payment Status</h3>
              <button style={styles.todayBtn}>Today 📅</button>
            </div>
            <div style={styles.donutContainer}>
              <div style={styles.donutChart}>
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r="50" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="20"
                    strokeDasharray={`${(paymentData.paid / 100) * 314} 314`}
                    strokeLinecap="round"
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="20"
                    strokeDasharray={`${(paymentData.pending / 100) * 314} 314`}
                    strokeDashoffset={`${-(paymentData.paid / 100) * 314}`}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="20"
                    strokeDasharray={`${(paymentData.unpaid / 100) * 314} 314`}
                    strokeDashoffset={`${-((paymentData.paid + paymentData.pending) / 100) * 314}`}
                    transform="rotate(-90 70 70)"
                  />
                </svg>
                <div style={styles.donutCenter}>
                  <span style={styles.donutValue}>{paymentData.total}+</span>
                  <span style={styles.donutLabel}>Total Employees</span>
                </div>
              </div>
              <div style={styles.donutLegend}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span style={styles.legendText}><span style={styles.legendValue}>{paymentData.paid}%</span> Successfully Paid</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#f59e0b')}></div>
                  <span style={styles.legendText}><span style={styles.legendValue}>{paymentData.pending}%</span> Pending</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#fbbf24')}></div>
                  <span style={styles.legendText}><span style={styles.legendValue}>{paymentData.unpaid}%</span> Unpaid</span>
                </div>
              </div>
            </div>
            <div style={styles.optimizeNote}>
              <span style={styles.noteIcon}>↑</span>
              <div>
                <p style={{ ...styles.noteText, margin: 0 }}>+12% from last month</p>
                <p style={{ ...styles.noteSubtext, margin: 0 }}>Optimize again to get best score</p>
              </div>
            </div>
          </div>

          {/* Company Cash Flow */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}>Company Cash Flow</h3>
              <button style={styles.todayBtn}>Today 📅</button>
            </div>
            <p style={styles.comparisonLabel}>Comparison</p>
            <div style={styles.comparisonLegend}>
              <div style={styles.legendItem}>
                <div style={styles.legendDot('#22c55e')}></div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Revenue</span>
              </div>
              <div style={styles.legendItem}>
                <div style={styles.legendDot('#ef4444')}></div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Expenses</span>
              </div>
            </div>
            <div style={styles.cashFlowChart}>
              <svg width="100%" height="100" viewBox="0 0 250 100" preserveAspectRatio="none">
                <path
                  d={generateLinePath(cashFlowData, 'revenue', 80, 250, 90, 10)}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                />
                <path
                  d={generateLinePath(cashFlowData, 'expenses', 80, 250, 90, 10)}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                />
              </svg>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                {cashFlowData.map((d, i) => (
                  <span key={i}>{d.date}</span>
                ))}
              </div>
              <div style={{ position: 'absolute', left: 0, top: 0, height: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '0.65rem', color: '#9ca3af' }}>
                <span>80k</span>
                <span>60k</span>
                <span>40k</span>
                <span>20k</span>
              </div>
            </div>
          </div>

          {/* Employee Salary Tracker */}
          <div style={styles.salaryCard}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}>Employee Salary Tracker</h3>
              <button style={styles.todayBtn}>Today 📅</button>
            </div>
            <div style={{ position: 'relative', paddingRight: '2rem' }}>
              <div style={styles.barChart}>
                {salaryTrackerData.map((data, index) => (
                  <div key={index} style={styles.barWrapper}>
                    <div style={styles.bar(data.value, index === 4)}>
                      {index === 4 && (
                        <div style={styles.barTooltip}>Avg</div>
                      )}
                    </div>
                    <span style={styles.barLabel}>{data.day}</span>
                  </div>
                ))}
              </div>
              <div style={styles.yAxisLabels}>
                <span>0.8K</span>
                <span>0.6K</span>
                <span>0.4K</span>
                <span>0.2K</span>
              </div>
            </div>
            <div style={styles.totalAmount}>
              <div>
                <p style={{ ...styles.amountLabel, margin: 0 }}>Total Amount</p>
                <p style={{ ...styles.amountValue, margin: 0 }}>$9823.00</p>
              </div>
              <div style={styles.amountLegend}>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#22c55e')}></div>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Employee</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={styles.legendDot('#8b5cf6')}></div>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Freelancer</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employees Table */}
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.tableTitle}>Employees Payroll</h3>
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
                <th style={styles.th}>Period</th>
                <th style={styles.th}>End Date</th>
                <th style={styles.th}>Salary</th>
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
                  <td style={styles.td}>
                    <div style={styles.periodInfo}>
                      <span style={styles.periodDate}>{employee.period}</span>
                      <span style={styles.periodType}>{employee.periodType}</span>
                    </div>
                  </td>
                  <td style={styles.td}>{employee.endDate}</td>
                  <td style={styles.td}>
                    <div style={styles.salaryInfo}>
                      <span style={styles.salaryValue}>{employee.salary}</span>
                      <span style={styles.salaryType}>{employee.salaryType}</span>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.statusBadge(getStatusColor(employee.status))}>
                      <span style={styles.statusDot(getStatusColor(employee.status))}></span>
                      {employee.status}
                    </span>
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

export default Taxasion;
