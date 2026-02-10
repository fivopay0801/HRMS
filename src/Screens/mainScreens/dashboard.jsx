import { useState } from 'react';
import Layout from '../../Components/Layout';

const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { label: 'New Employee', value: '1012', change: '+30%', changeType: 'positive', icon: '👤', color: '#8b5cf6' },
    { label: 'Resign Employee', value: '102', change: '-22%', changeType: 'negative', icon: '📋', color: '#f59e0b' },
    { label: 'Employee on Leave', value: '23', change: '+18%', changeType: 'positive', icon: '📅', color: '#3b82f6' },
    { label: 'New Application', value: '200', change: '-30%', changeType: 'negative', icon: '📄', color: '#ef4444' },
  ];

  const employees = [
    { id: 1, name: 'Floyd Miles', email: 'floydmiles@pagedone.io', department: 'Design', joinDate: 'Jun. 24, 2023', status: 'Active', avatar: '👨‍💼' },
    { id: 2, name: 'Savannah Nguyen', email: 'savannahrng@pagedone.io', department: 'Research', joinDate: 'Feb. 23, 2023', status: 'Inactive', avatar: '👩‍💻' },
    { id: 3, name: 'Cameron Williamson', email: 'cameron@pagedone.io', department: 'Development', joinDate: 'Oct. 23, 2023', status: 'Onboarding', avatar: '👨‍🔧' },
    { id: 4, name: 'Darrell Steward', email: 'darrellstew@pagedone.io', department: 'AI & ML', joinDate: 'Jul. 12, 2023', status: 'Inactive', avatar: '👨‍🔬' },
    { id: 5, name: 'Stive Bran', email: 'Stivebran@pagedone.io', department: 'Design', joinDate: 'Sep. 29, 2023', status: 'Active', avatar: '👩‍🎨' },
    { id: 6, name: 'Alfred Frook', email: 'alfredfrook@pagedone.io', department: 'Design', joinDate: 'Dec. 02, 2023', status: 'Active', avatar: '👨‍💻' },
  ];

  const schedules = [
    { id: 1, title: 'Team Briefing', description: 'Discuss priorities for the week', person: 'Ethan Miller', time: '09:00 AM - 09:30 AM', priority: 'Critical', color: '#ef4444' },
    { id: 2, title: 'Compensation Review', description: 'Review and update salary structures', person: 'Emily Johnson', time: '10:30 AM - 12:00 PM', priority: 'Urgent', color: '#f59e0b' },
    { id: 3, title: 'Administrative Tasks', description: 'Handle paperwork and documentation', person: 'Olivia Carter', time: '12:00 PM - 01:00 PM', priority: 'Routine', color: '#22c55e' },
  ];

  const announcements = [
    { id: 1, title: 'Outing schedule for every department', time: 'Today 11:30 AM', icon: '🗓️' },
    { id: 2, title: 'Meeting HR Department', time: 'Today 11:30 AM', icon: '👥' },
    { id: 3, title: 'IT Department need two more talents for ux/ui Designer position', time: 'Today 11:30 AM', icon: '💼' },
    { id: 4, title: 'Enrich your skills with exclusive workshops led by experts', time: 'Today 11:30 AM', icon: '📚' },
  ];

  const chartData = [
    { day: 'Mon', value1: 45, value2: 30, value3: 20 },
    { day: 'Tue', value1: 55, value2: 40, value3: 25 },
    { day: 'Wed', value1: 60, value2: 35, value3: 30 },
    { day: 'Thu', value1: 50, value2: 45, value3: 20 },
    { day: 'Fri', value1: 40, value2: 50, value3: 35 },
    { day: 'Sat', value1: 35, value2: 30, value3: 25 },
    { day: 'Sun', value1: 25, value2: 20, value3: 15 },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return '#22c55e';
      case 'Inactive': return '#ef4444';
      case 'Onboarding': return '#f59e0b';
      default: return '#6b7280';
    }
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
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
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
      gridTemplateColumns: '1fr 320px',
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
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
    },
    statCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      border: '1px solid #f3f4f6',
    },
    statIcon: (color) => ({
      width: '40px',
      height: '40px',
      borderRadius: '10px',
      background: `${color}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.25rem',
    }),
    statValue: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: '#1f2937',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    statChange: (type) => ({
      fontSize: '0.8rem',
      fontWeight: '600',
      color: type === 'positive' ? '#22c55e' : '#ef4444',
    }),
    statLabel: {
      fontSize: '0.875rem',
      color: '#6b7280',
      margin: 0,
    },
    chartSection: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1rem',
    },
    chartCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.25rem',
      border: '1px solid #f3f4f6',
      gridColumn: 'span 1',
    },
    chartHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    chartTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    chartDropdown: {
      padding: '0.375rem 0.75rem',
      fontSize: '0.8rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      background: '#ffffff',
      color: '#6b7280',
      cursor: 'pointer',
    },
    barChart: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: '150px',
      gap: '0.5rem',
      padding: '0 0.5rem',
    },
    barGroup: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      flex: 1,
    },
    barStack: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      width: '100%',
      maxWidth: '35px',
    },
    bar: (height, color) => ({
      height: `${height}px`,
      background: color,
      borderRadius: '4px',
    }),
    barLabel: {
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    tableCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.25rem',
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
    tableSearchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: '#f9fafb',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      width: '180px',
    },
    tableSearchInput: {
      border: 'none',
      outline: 'none',
      fontSize: '0.8rem',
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
      padding: '0.75rem 0.5rem',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: '#6b7280',
      borderBottom: '1px solid #f3f4f6',
    },
    td: {
      padding: '0.875rem 0.5rem',
      fontSize: '0.875rem',
      color: '#1f2937',
      borderBottom: '1px solid #f3f4f6',
    },
    employeeCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    employeeAvatar: {
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      background: '#f3f4f6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
    },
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
      gap: '0.25rem',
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
      fontSize: '1rem',
      color: '#9ca3af',
    },
    scheduleCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.25rem',
      border: '1px solid #f3f4f6',
    },
    scheduleHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    scheduleTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    todayBtn: {
      padding: '0.375rem 0.75rem',
      fontSize: '0.8rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      background: '#ffffff',
      color: '#6b7280',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
    },
    scheduleList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    scheduleItem: (color) => ({
      padding: '1rem',
      borderRadius: '12px',
      borderLeft: `4px solid ${color}`,
      background: '#fafafa',
    }),
    schedulePriority: (color) => ({
      fontSize: '0.7rem',
      fontWeight: '600',
      color: color,
      marginBottom: '0.25rem',
    }),
    scheduleItemTitle: {
      fontSize: '0.925rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: '0 0 0.25rem 0',
    },
    scheduleItemDesc: {
      fontSize: '0.8rem',
      color: '#6b7280',
      margin: '0 0 0.5rem 0',
    },
    scheduleItemMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.75rem',
      color: '#9ca3af',
    },
    schedulePerson: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
    },
    personAvatar: {
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: '#e5e7eb',
    },
    announcementCard: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.25rem',
      border: '1px solid #f3f4f6',
    },
    announcementHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    announcementTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    seeAllBtn: {
      padding: '0.375rem 0.75rem',
      fontSize: '0.8rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      background: '#ffffff',
      color: '#6b7280',
      cursor: 'pointer',
    },
    announcementList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    announcementItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem',
      padding: '0.5rem 0',
    },
    announcementIcon: {
      width: '36px',
      height: '36px',
      borderRadius: '10px',
      background: '#f3f4f6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      flexShrink: 0,
    },
    announcementContent: {
      flex: 1,
    },
    announcementItemTitle: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
      margin: '0 0 0.25rem 0',
      lineHeight: 1.4,
    },
    announcementTime: {
      fontSize: '0.75rem',
      color: '#9ca3af',
      margin: 0,
    },
    announcementMore: {
      color: '#9ca3af',
      cursor: 'pointer',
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
            <p style={styles.breadcrumb}>Home</p>
          </div>
          <div style={styles.headerActions}>
            <div style={styles.searchBox}>
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search..."
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button style={styles.iconButton}>📅</button>
            <button style={styles.attendanceBtn}>
              <span>✅</span> Attendance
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
            {/* Stats and Chart Row */}
            <div style={styles.chartSection}>
              {/* Stats Cards */}
              <div style={styles.statsRow}>
                {stats.map((stat, index) => (
                  <div key={index} style={styles.statCard}>
                    <div style={styles.statIcon(stat.color)}>{stat.icon}</div>
                    <h3 style={styles.statValue}>
                      {stat.value}
                      <span style={styles.statChange(stat.changeType)}>{stat.change}</span>
                    </h3>
                    <p style={styles.statLabel}>{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div style={styles.chartCard}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>Employee Tracker</h3>
                  <select style={styles.chartDropdown}>
                    <option>This week</option>
                    <option>Last week</option>
                    <option>This month</option>
                  </select>
                </div>
                <div style={styles.barChart}>
                  {chartData.map((data, index) => (
                    <div key={index} style={styles.barGroup}>
                      <div style={styles.barStack}>
                        <div style={styles.bar(data.value3, '#fbbf24')}></div>
                        <div style={styles.bar(data.value2, '#3b82f6')}></div>
                        <div style={styles.bar(data.value1, '#22c55e')}></div>
                      </div>
                      <span style={styles.barLabel}>{data.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Employees Table */}
            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h3 style={styles.tableTitle}>Employees Status</h3>
                <div style={styles.tableSearchBox}>
                  <span>🔍</span>
                  <input
                    type="text"
                    placeholder="Search here"
                    style={styles.tableSearchInput}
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
                    <th style={styles.th}>Department</th>
                    <th style={styles.th}>Join Date</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td style={styles.td}>
                        <input type="checkbox" />
                      </td>
                      <td style={styles.td}>
                        <div style={styles.employeeCell}>
                          <div style={styles.employeeAvatar}>{employee.avatar}</div>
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
            {/* Upcoming Schedule */}
            <div style={styles.scheduleCard}>
              <div style={styles.scheduleHeader}>
                <h3 style={styles.scheduleTitle}>Upcoming Schedule</h3>
                <button style={styles.todayBtn}>
                  Today 📅
                </button>
              </div>
              <div style={styles.scheduleList}>
                {schedules.map((schedule) => (
                  <div key={schedule.id} style={styles.scheduleItem(schedule.color)}>
                    <p style={styles.schedulePriority(schedule.color)}>• {schedule.priority}</p>
                    <h4 style={styles.scheduleItemTitle}>{schedule.title}</h4>
                    <p style={styles.scheduleItemDesc}>{schedule.description}</p>
                    <div style={styles.scheduleItemMeta}>
                      <div style={styles.schedulePerson}>
                        <div style={styles.personAvatar}></div>
                        <span>{schedule.person}</span>
                      </div>
                      <span>🕐 {schedule.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Announcements */}
            <div style={styles.announcementCard}>
              <div style={styles.announcementHeader}>
                <h3 style={styles.announcementTitle}>Announcement</h3>
                <button style={styles.seeAllBtn}>See all</button>
              </div>
              <div style={styles.announcementList}>
                {announcements.map((announcement) => (
                  <div key={announcement.id} style={styles.announcementItem}>
                    <div style={styles.announcementIcon}>{announcement.icon}</div>
                    <div style={styles.announcementContent}>
                      <p style={styles.announcementItemTitle}>{announcement.title}</p>
                      <p style={styles.announcementTime}>{announcement.time}</p>
                    </div>
                    <span style={styles.announcementMore}>⋮</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          @media (max-width: 1200px) {
            .main-grid {
              grid-template-columns: 1fr !important;
            }
          }
          button:hover {
            opacity: 0.9;
          }
          .add-employee-btn:hover {
            background: #7c3aed !important;
          }
          tr:hover {
            background: #fafafa;
          }
        `}
      </style>
    </Layout>
  );
};

export default Dashboard;
