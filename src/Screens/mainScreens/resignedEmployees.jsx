import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ResignedEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const user = authStorage.getUser();

  // Load resigned employees data
  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.employees.listResigned();
      setEmployees(response?.data || response || []);
    } catch (err) {
      console.error('Error loading resigned employees:', err);
      setError('Unable to load resigned employees. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.employeeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || emp.resignationType === typeFilter;
      const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
      return matchesSearch && matchesType && matchesDept;
    });
  }, [employees, searchQuery, typeFilter, departmentFilter]);

  // Statistics
  const stats = useMemo(() => {
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    
    return {
      total: employees.length,
      thisMonth: employees.filter((e) => {
        const date = new Date(e.resignationDate);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }).length,
      voluntary: employees.filter((e) => e.resignationType === 'voluntary').length,
      terminated: employees.filter((e) => e.resignationType === 'terminated').length,
      inNotice: employees.filter((e) => e.status === 'in_notice_period').length,
    };
  }, [employees]);

  // Unique departments and reasons for filters
  const uniqueDepartments = useMemo(() => {
    return [...new Set(employees.map((e) => e.department).filter(Boolean))];
  }, [employees]);

  // Status and type configurations
  const statusConfig = {
    in_notice_period: { label: 'In Notice Period', bg: '#fef3c7', text: '#f59e0b' },
    completed: { label: 'Completed', bg: '#d1fae5', text: '#10b981' },
    pending_clearance: { label: 'Pending Clearance', bg: '#fee2e2', text: '#ef4444' },
  };

  const typeConfig = {
    voluntary: { label: 'Voluntary', bg: '#dbeafe', text: '#3b82f6' },
    terminated: { label: 'Terminated', bg: '#fee2e2', text: '#ef4444' },
    retirement: { label: 'Retirement', bg: '#f3f4f6', text: '#6b7280' },
    other: { label: 'Other', bg: '#f3f4f6', text: '#6b7280' },
  };

  // View employee details
  const viewDetails = (employee) => {
    setSelectedEmployee(employee);
    setShowDetailModal(true);
  };

  // Download exit letter
  const downloadExitLetter = async (employeeId) => {
    try {
      const response = await restService.employees.downloadExitLetter(employeeId);
      // Handle file download
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `exit-letter-${employeeId}.pdf`;
      a.click();
    } catch (err) {
      console.error('Error downloading exit letter:', err);
      alert('Failed to download exit letter');
    }
  };

  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Resigned Employees Report', 14, 22);
    
    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Add statistics
    doc.setFontSize(12);
    doc.text(`Total Resigned: ${stats.total}`, 14, 40);
    doc.text(`This Month: ${stats.thisMonth}`, 14, 48);
    doc.text(`Voluntary: ${stats.voluntary}`, 14, 56);
    doc.text(`Terminated: ${stats.terminated}`, 14, 64);
    
    // Prepare table data
    const tableData = filteredEmployees.map((emp) => [
      emp.name || '-',
      emp.employeeId || '-',
      emp.department || '-',
      typeConfig[emp.resignationType]?.label || emp.resignationType || '-',
      formatDate(emp.lastWorkingDay),
      calculateNoticeRemaining(emp.lastWorkingDay),
      statusConfig[emp.status]?.label || emp.status || '-',
    ]);
    
    // Add table
    autoTable(doc, {
      startY: 75,
      head: [['Name', 'Employee ID', 'Department', 'Type', 'Last Working Day', 'Notice Period', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [139, 92, 246] },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 25 },
        2: { cellWidth: 30 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { cellWidth: 25 },
        6: { cellWidth: 25 },
      },
    });
    
    // Save PDF
    doc.save(`resigned-employees-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Calculate notice period remaining
  const calculateNoticeRemaining = (lastWorkingDay) => {
    if (!lastWorkingDay) return '-';
    const today = new Date();
    const lastDay = new Date(lastWorkingDay);
    const diffTime = lastDay - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `${diffDays} days` : 'Completed';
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
    },
    headerTitle: {
      fontSize: '1.5rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    headerSubtitle: {
      fontSize: '0.875rem',
      color: '#6b7280',
      margin: '0.25rem 0 0 0',
    },
    exportButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1.25rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
      color: '#374151',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem',
    },
    statCard: (color) => ({
      background: '#ffffff',
      borderRadius: '12px',
      padding: '1.25rem',
      border: '1px solid #f3f4f6',
      boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
      borderLeft: `4px solid ${color}`,
    }),
    statLabel: {
      fontSize: '0.875rem',
      color: '#6b7280',
      marginBottom: '0.5rem',
    },
    statValue: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: '#1f2937',
    },
    filtersCard: {
      background: '#ffffff',
      borderRadius: '12px',
      padding: '1rem',
      marginBottom: '1rem',
      border: '1px solid #f3f4f6',
      display: 'flex',
      gap: '1rem',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: '#f9fafb',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      flex: 1,
      minWidth: '250px',
    },
    searchInput: {
      border: 'none',
      outline: 'none',
      fontSize: '0.875rem',
      background: 'transparent',
      width: '100%',
    },
    filterSelect: {
      padding: '0.5rem 1rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.875rem',
      background: '#ffffff',
      cursor: 'pointer',
      minWidth: '150px',
    },
    tableCard: {
      background: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #f3f4f6',
      overflow: 'hidden',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    th: {
      textAlign: 'left',
      padding: '1rem',
      fontSize: '0.8rem',
      fontWeight: '600',
      color: '#6b7280',
      background: '#f9fafb',
      borderBottom: '1px solid #f3f4f6',
    },
    td: {
      padding: '1rem',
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
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: '#ef4444',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontSize: '1rem',
      fontWeight: '600',
    },
    employeeInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    employeeName: {
      fontWeight: '600',
      color: '#1f2937',
    },
    employeeId: {
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    statusBadge: (config) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.375rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600',
      background: config?.bg || '#f3f4f6',
      color: config?.text || '#6b7280',
    }),
    typeBadge: (config) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.375rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600',
      background: config?.bg || '#f3f4f6',
      color: config?.text || '#6b7280',
    }),
    actionsCell: {
      display: 'flex',
      gap: '0.5rem',
    },
    actionBtn: {
      padding: '0.375rem 0.75rem',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600',
      cursor: 'pointer',
      background: '#ffffff',
      color: '#374151',
    },
    iconBtn: {
      padding: '0.375rem',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      background: '#ffffff',
      cursor: 'pointer',
      fontSize: '1rem',
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem',
      color: '#6b7280',
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modalContent: {
      background: '#ffffff',
      borderRadius: '16px',
      width: '90%',
      maxWidth: '700px',
      maxHeight: '90vh',
      overflow: 'auto',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1.5rem',
      borderBottom: '1px solid #f3f4f6',
    },
    modalTitle: {
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    modalCloseBtn: {
      background: 'none',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer',
      color: '#6b7280',
    },
    modalBody: {
      padding: '1.5rem',
    },
    detailSection: {
      marginBottom: '1.5rem',
    },
    detailLabel: {
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#6b7280',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: '0.5rem',
    },
    detailValue: {
      fontSize: '0.95rem',
      color: '#1f2937',
      fontWeight: '500',
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
    },
    sectionTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '1rem',
      paddingBottom: '0.5rem',
      borderBottom: '1px solid #f3f4f6',
    },
    infoRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '0.75rem 0',
      borderBottom: '1px solid #f3f4f6',
    },
    infoLabel: {
      fontSize: '0.875rem',
      color: '#6b7280',
    },
    infoValue: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
    },
    checklist: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    },
    checklistItem: (isDone) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem',
      borderRadius: '6px',
      background: isDone ? '#d1fae5' : '#f3f4f6',
      color: isDone ? '#10b981' : '#6b7280',
    }),
    modalFooter: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '0.75rem',
      padding: '1rem 1.5rem',
      borderTop: '1px solid #f3f4f6',
    },
    cancelBtn: {
      padding: '0.625rem 1.25rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      background: '#ffffff',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
    },
    primaryBtn: {
      padding: '0.625rem 1.25rem',
      border: 'none',
      borderRadius: '8px',
      background: '#8b5cf6',
      color: '#ffffff',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  return (
    <Layout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>Resigned Employees</h1>
            <p style={styles.headerSubtitle}>Track and manage employee exits</p>
          </div>
          <button style={styles.exportButton} onClick={exportToPDF}>📥 Export Report</button>
        </div>

        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard('#8b5cf6')}>
            <div style={styles.statLabel}>Total Resigned</div>
            <div style={styles.statValue}>{stats.total}</div>
          </div>
          <div style={styles.statCard('#3b82f6')}>
            <div style={styles.statLabel}>This Month</div>
            <div style={styles.statValue}>{stats.thisMonth}</div>
          </div>
          <div style={styles.statCard('#22c55e')}>
            <div style={styles.statLabel}>Voluntary</div>
            <div style={styles.statValue}>{stats.voluntary}</div>
          </div>
          <div style={styles.statCard('#ef4444')}>
            <div style={styles.statLabel}>Terminated</div>
            <div style={styles.statValue}>{stats.terminated}</div>
          </div>
          <div style={styles.statCard('#f59e0b')}>
            <div style={styles.statLabel}>In Notice Period</div>
            <div style={styles.statValue}>{stats.inNotice}</div>
          </div>
        </div>

        {/* Filters */}
        <div style={styles.filtersCard}>
          <div style={styles.searchBox}>
            <span>🔍</span>
            <input
              type="text"
              style={styles.searchInput}
              placeholder="Search by name, ID, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            style={styles.filterSelect}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="voluntary">Voluntary</option>
            <option value="terminated">Terminated</option>
            <option value="retirement">Retirement</option>
            <option value="other">Other</option>
          </select>
          <select
            style={styles.filterSelect}
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {uniqueDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div style={styles.tableCard}>
          {loading ? (
            <div style={styles.emptyState}>Loading...</div>
          ) : error ? (
            <div style={styles.emptyState}>{error}</div>
          ) : filteredEmployees.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
              <div>No resigned employees found</div>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Employee</th>
                  <th style={styles.th}>Department</th>
                  <th style={styles.th}>Resignation Type</th>
                  <th style={styles.th}>Last Working Day</th>
                  <th style={styles.th}>Notice Period</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td style={styles.td}>
                      <div style={styles.employeeCell}>
                        <div style={styles.employeeAvatar}>
                          {employee.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={styles.employeeInfo}>
                          <div style={styles.employeeName}>{employee.name}</div>
                          <div style={styles.employeeId}>{employee.employeeId}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>{employee.department || '-'}</td>
                    <td style={styles.td}>
                      <span style={styles.typeBadge(typeConfig[employee.resignationType])}>
                        {typeConfig[employee.resignationType]?.label || employee.resignationType}
                      </span>
                    </td>
                    <td style={styles.td}>{formatDate(employee.lastWorkingDay)}</td>
                    <td style={styles.td}>
                      {calculateNoticeRemaining(employee.lastWorkingDay)}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.statusBadge(statusConfig[employee.status])}>
                        {statusConfig[employee.status]?.label || employee.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionsCell}>
                        <button
                          style={styles.iconBtn}
                          onClick={() => viewDetails(employee)}
                          title="View Details"
                        >
                          👁
                        </button>
                        <button
                          style={styles.actionBtn}
                          onClick={() => downloadExitLetter(employee.id)}
                          title="Download Exit Letter"
                        >
                          📄 Exit Letter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Modal */}
        {showDetailModal && selectedEmployee && (
          <div style={styles.modalOverlay} onClick={() => setShowDetailModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Employee Exit Details</h2>
                <button style={styles.modalCloseBtn} onClick={() => setShowDetailModal(false)}>
                  ×
                </button>
              </div>
              <div style={styles.modalBody}>
                {/* Personal Info */}
                <div style={styles.sectionTitle}>Personal Information</div>
                <div style={styles.detailGrid}>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Full Name</div>
                    <div style={styles.detailValue}>{selectedEmployee.name}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Employee ID</div>
                    <div style={styles.detailValue}>{selectedEmployee.employeeId}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Email</div>
                    <div style={styles.detailValue}>{selectedEmployee.email}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Phone</div>
                    <div style={styles.detailValue}>{selectedEmployee.phone || '-'}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Department</div>
                    <div style={styles.detailValue}>{selectedEmployee.department || '-'}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Role</div>
                    <div style={styles.detailValue}>{selectedEmployee.role || '-'}</div>
                  </div>
                </div>

                {/* Employment Info */}
                <div style={styles.sectionTitle}>Employment Information</div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Joining Date</span>
                  <span style={styles.infoValue}>{formatDate(selectedEmployee.joiningDate)}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Resignation Date</span>
                  <span style={styles.infoValue}>
                    {formatDate(selectedEmployee.resignationDate)}
                  </span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Last Working Day</span>
                  <span style={styles.infoValue}>
                    {formatDate(selectedEmployee.lastWorkingDay)}
                  </span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Notice Period</span>
                  <span style={styles.infoValue}>
                    {selectedEmployee.noticePeriodDays || '-'} days
                  </span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Resignation Type</span>
                  <span style={styles.typeBadge(typeConfig[selectedEmployee.resignationType])}>
                    {typeConfig[selectedEmployee.resignationType]?.label ||
                      selectedEmployee.resignationType}
                  </span>
                </div>

                {/* Reason */}
                <div style={styles.sectionTitle}>Reason for Leaving</div>
                <div style={styles.detailValue}>{selectedEmployee.reason || '-'}</div>

                {/* Exit Interview */}
                {selectedEmployee.exitNotes && (
                  <>
                    <div style={styles.sectionTitle}>Exit Interview Notes</div>
                    <div style={styles.detailValue}>{selectedEmployee.exitNotes}</div>
                  </>
                )}

                {/* Assets Returned */}
                <div style={styles.sectionTitle}>Assets Returned</div>
                <div style={styles.checklist}>
                  {(selectedEmployee.assetsReturned || []).map((asset, index) => (
                    <div key={index} style={styles.checklistItem(asset.returned)}>
                      {asset.returned ? '✅' : '⏳'} {asset.name}
                      {asset.returned && asset.returnedDate && (
                        <span style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>
                          {formatDate(asset.returnedDate)}
                        </span>
                      )}
                    </div>
                  ))}
                  {(!selectedEmployee.assetsReturned ||
                    selectedEmployee.assetsReturned.length === 0) && (
                    <div style={{ color: '#6b7280', fontStyle: 'italic' }}>No assets recorded</div>
                  )}
                </div>

                {/* Final Settlement */}
                <div style={styles.sectionTitle}>Final Settlement</div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Status</span>
                  <span
                    style={{
                      ...styles.statusBadge(
                        selectedEmployee.settlementStatus === 'completed'
                          ? statusConfig.completed
                          : statusConfig.pending_clearance
                      ),
                      margin: 0,
                    }}
                  >
                    {selectedEmployee.settlementStatus === 'completed'
                      ? 'Completed'
                      : 'Pending'}
                  </span>
                </div>
                {selectedEmployee.settlementAmount && (
                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Settlement Amount</span>
                    <span style={styles.infoValue}>${selectedEmployee.settlementAmount}</span>
                  </div>
                )}
              </div>
              <div style={styles.modalFooter}>
                <button style={styles.cancelBtn} onClick={() => setShowDetailModal(false)}>
                  Close
                </button>
                <button
                  style={styles.primaryBtn}
                  onClick={() => downloadExitLetter(selectedEmployee.id)}
                >
                  📄 Download Exit Letter
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ResignedEmployees;
