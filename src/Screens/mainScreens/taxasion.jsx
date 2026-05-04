import { useEffect, useMemo, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const Taxasion = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [slips, setSlips] = useState([]);
  const [taxStructure, setTaxStructure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const user = authStorage.getUser();
  const isManager = ['admin', 'hr'].includes(String(user?.role || '').toLowerCase());

  const loadPayroll = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [salaryRes, slipsRes] = await Promise.all([
        restService.payroll.salary(user.id),
        restService.payroll.slips(),
      ]);

      let salaryList = Array.isArray(salaryRes)
        ? salaryRes
        : Array.isArray(salaryRes?.data)
          ? salaryRes.data
          : salaryRes
            ? [salaryRes]
            : [];

      // Deduplicate by email (case-insensitive), keeping first occurrence
      const seenEmails = new Set();
      salaryList = salaryList.filter((record) => {
        const email = String(record?.email || '').toLowerCase();
        if (!email || seenEmails.has(email)) return false;
        seenEmails.add(email);
        return true;
      });

      const slipList = Array.isArray(slipsRes)
        ? slipsRes
        : Array.isArray(slipsRes?.data)
          ? slipsRes.data
          : [];

      setSalaryRecords(salaryList);
      setSlips(slipList);

      const taxRes = await restService.tax.structure();
      setTaxStructure(taxRes || null);
    } catch (_error) {
      setError('Unable to load payroll data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, [user?.id]);

  const generatePayroll = async () => {
    setActionLoading(true);
    setError('');
    try {
      await restService.payroll.generate();
      await loadPayroll();
    } catch (_error) {
      setError('Unable to trigger payroll generation');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (amount, currency = 'USD') => {
    const numericAmount = Number(amount || 0);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(numericAmount);
  };

  const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? '-'
      : date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
  };

  const getStatusStyles = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'active') {
      return { background: '#dcfce7', color: '#166534' };
    }
    if (normalized === 'inactive') {
      return { background: '#fee2e2', color: '#991b1b' };
    }
    return { background: '#e5e7eb', color: '#374151' };
  };

  const payrollRows = useMemo(
    () =>
      salaryRecords
        .map((record) => {
          const employeeName = [record?.user?.firstName, record?.user?.lastName].filter(Boolean).join(' ').trim();
          return {
            ...record,
            employeeName: employeeName || 'Unknown Employee',
            email: record?.user?.email || '-',
            role: record?.user?.designation || record?.user?.role || '-',
            department: record?.user?.department || '-',
            status: record?.user?.status || '-',
            currency: record?.currency || 'USD',
          };
        })
        .filter((record) => {
          const query = searchQuery.toLowerCase();
          if (!query) return true;
          return (
            record.employeeName.toLowerCase().includes(query) ||
            String(record.email).toLowerCase().includes(query) ||
            String(record.role).toLowerCase().includes(query) ||
            String(record.department).toLowerCase().includes(query) ||
            String(record.status).toLowerCase().includes(query)
          );
        }),
    [salaryRecords, searchQuery]
  );

  const currentUserPayroll = useMemo(() => {
    return payrollRows.find((record) => record.userId === user?.id) || payrollRows[0] || null;
  }, [payrollRows, user?.id]);

  const payrollSummary = useMemo(() => {
    return salaryRecords.reduce(
      (acc, record) => {
        acc.totalEmployees += 1;
        acc.totalGross += Number(record?.grossSalary || 0);
        acc.totalNet += Number(record?.netSalary || 0);
        acc.totalDeductions += Number(record?.deductions || 0);
        return acc;
      },
      { totalEmployees: 0, totalGross: 0, totalNet: 0, totalDeductions: 0 }
    );
  }, [salaryRecords]);

  const summaryCards = [
    {
      label: 'Employees',
      value: payrollSummary.totalEmployees,
      note: 'Active payroll records',
      accent: '#1d4ed8',
      background: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
    },
    {
      label: 'Gross Payroll',
      value: formatCurrency(payrollSummary.totalGross),
      note: 'Before deductions',
      accent: '#047857',
      background: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 100%)',
    },
    {
      label: 'Net Payroll',
      value: formatCurrency(payrollSummary.totalNet),
      note: 'Take-home total',
      accent: '#7c3aed',
      background: 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 100%)',
    },
    {
      label: 'Payroll Slips',
      value: slips.length,
      note: 'Available documents',
      accent: '#b45309',
      background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
    },
  ];

  const styles = {
    page: {
      padding: '1.5rem',
      background: '#f8fafc',
      minHeight: '100vh',
    },
    hero: {
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
      borderRadius: '24px',
      padding: '1.5rem',
      color: '#ffffff',
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
      flexWrap: 'wrap',
      marginBottom: '1.25rem',
      boxShadow: '0 20px 45px rgba(15, 23, 42, 0.18)',
    },
    heroTitle: {
      margin: 0,
      fontSize: '1.8rem',
      fontWeight: 700,
    },
    heroText: {
      margin: '0.5rem 0 0 0',
      color: 'rgba(255,255,255,0.78)',
      maxWidth: '560px',
      lineHeight: 1.6,
    },
    heroMeta: {
      display: 'flex',
      gap: '0.75rem',
      flexWrap: 'wrap',
      alignItems: 'center',
    },
    heroChip: {
      padding: '0.6rem 0.9rem',
      background: 'rgba(255,255,255,0.12)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '999px',
      fontSize: '0.85rem',
      color: '#e2e8f0',
    },
    actionButton: {
      alignSelf: 'center',
      border: 'none',
      background: '#f8fafc',
      color: '#0f172a',
      borderRadius: '12px',
      padding: '0.9rem 1.2rem',
      fontWeight: 700,
      cursor: 'pointer',
      minWidth: '170px',
    },
    error: {
      margin: '0 0 1rem 0',
      color: '#b91c1c',
      background: '#fee2e2',
      border: '1px solid #fecaca',
      borderRadius: '12px',
      padding: '0.9rem 1rem',
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '1rem',
      marginBottom: '1rem',
    },
    summaryCard: (card) => ({
      background: card.background,
      borderRadius: '18px',
      padding: '1.1rem',
      border: '1px solid rgba(255,255,255,0.45)',
    }),
    summaryLabel: {
      margin: 0,
      fontSize: '0.85rem',
      color: '#475569',
      fontWeight: 600,
    },
    summaryValue: (accent) => ({
      margin: '0.45rem 0 0.3rem 0',
      fontSize: '1.7rem',
      fontWeight: 700,
      color: accent,
    }),
    summaryNote: {
      margin: 0,
      color: '#64748b',
      fontSize: '0.85rem',
    },
    contentGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '1rem',
      alignItems: 'start',
      marginBottom: '1rem',
    },
    card: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '20px',
      boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)',
    },
    section: {
      padding: '1.2rem',
    },
    sectionTitle: {
      margin: 0,
      color: '#0f172a',
      fontSize: '1.05rem',
      fontWeight: 700,
    },
    sectionSubtitle: {
      margin: '0.35rem 0 0 0',
      color: '#64748b',
      fontSize: '0.9rem',
    },
    featuredHeader: {
      padding: '1.2rem',
      borderBottom: '1px solid #e2e8f0',
      background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
    },
    spotlight: {
      margin: '1rem 1.2rem 0 1.2rem',
      borderRadius: '18px',
      padding: '1rem',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
      border: '1px solid #dbeafe',
    },
    spotlightName: {
      margin: 0,
      color: '#0f172a',
      fontSize: '1.2rem',
      fontWeight: 700,
    },
    spotlightMeta: {
      margin: '0.3rem 0 0 0',
      color: '#475569',
      lineHeight: 1.6,
    },
    metricGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gap: '0.75rem',
      padding: '1.2rem',
    },
    metricCard: {
      borderRadius: '14px',
      background: '#f8fafc',
      border: '1px solid #e2e8f0',
      padding: '0.9rem',
    },
    metricLabel: {
      margin: 0,
      color: '#64748b',
      fontSize: '0.8rem',
      fontWeight: 600,
    },
    metricValue: {
      margin: '0.35rem 0 0 0',
      color: '#0f172a',
      fontSize: '1rem',
      fontWeight: 700,
    },
    taxList: {
      display: 'grid',
      gap: '0.7rem',
      marginTop: '1rem',
    },
    taxRow: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
      paddingBottom: '0.65rem',
      borderBottom: '1px solid #f1f5f9',
      color: '#334155',
      fontSize: '0.9rem',
    },
    taxLabel: {
      color: '#64748b',
      fontWeight: 600,
    },
    tableCard: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '20px',
      boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)',
      overflow: 'hidden',
    },
    tableHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
      alignItems: 'center',
      padding: '1.2rem',
      borderBottom: '1px solid #e2e8f0',
      flexWrap: 'wrap',
    },
    searchInput: {
      width: '100%',
      maxWidth: '320px',
      border: '1px solid #cbd5e1',
      borderRadius: '12px',
      padding: '0.75rem 0.9rem',
      color: '#0f172a',
      background: '#ffffff',
      outline: 'none',
    },
    tableWrap: {
      overflowX: 'auto',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '980px',
    },
    th: {
      textAlign: 'left',
      padding: '0.95rem 1rem',
      background: '#f8fafc',
      color: '#475569',
      fontSize: '0.78rem',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      borderBottom: '1px solid #e2e8f0',
    },
    td: {
      padding: '1rem',
      borderBottom: '1px solid #f1f5f9',
      color: '#334155',
      verticalAlign: 'top',
    },
    employeeCell: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.2rem',
    },
    employeeName: {
      margin: 0,
      color: '#0f172a',
      fontWeight: 700,
    },
    employeeEmail: {
      margin: 0,
      color: '#64748b',
      fontSize: '0.85rem',
    },
    amountPrimary: {
      color: '#0f172a',
      fontWeight: 700,
    },
    amountMuted: {
      color: '#64748b',
      fontSize: '0.85rem',
      marginTop: '0.2rem',
    },
    statusBadge: (status) => ({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0.35rem 0.7rem',
      borderRadius: '999px',
      fontSize: '0.8rem',
      fontWeight: 700,
      textTransform: 'capitalize',
      ...getStatusStyles(status),
    }),
    emptyState: {
      padding: '2rem 1rem',
      textAlign: 'center',
      color: '#64748b',
    },
  };

  return (
    <Layout>
      <div style={styles.page}>
        <div style={styles.hero}>
          <div>
            <h1 style={styles.heroTitle}>Payroll Management</h1>
            <p style={styles.heroText}>
              Track employee compensation, review live payroll totals, and keep salary records in a clean HRMS structure.
            </p>
            <div style={styles.heroMeta}>
              <span style={styles.heroChip}>{payrollSummary.totalEmployees} employees</span>
              <span style={styles.heroChip}>{slips.length} payslips</span>
              <span style={styles.heroChip}>Updated {formatDate(currentUserPayroll?.updatedAt)}</span>
            </div>
          </div>
          {isManager && (
            <button onClick={generatePayroll} disabled={actionLoading} style={styles.actionButton}>
              {actionLoading ? 'Generating...' : 'Generate Payroll'}
            </button>
          )}
        </div>

        {loading && <p>Loading payroll...</p>}
        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.summaryGrid}>
          {summaryCards.map((card) => (
            <div key={card.label} style={styles.summaryCard(card)}>
              <p style={styles.summaryLabel}>{card.label}</p>
              <p style={styles.summaryValue(card.accent)}>{card.value}</p>
              <p style={styles.summaryNote}>{card.note}</p>
            </div>
          ))}
        </div>

        <div style={styles.contentGrid}>
          <div style={styles.card}>
            <div style={styles.featuredHeader}>
              <h3 style={styles.sectionTitle}>{isManager ? 'Featured Record' : 'My Salary Overview'}</h3>
              <p style={styles.sectionSubtitle}>Key salary components for the highlighted employee record.</p>
            </div>

            <div style={styles.spotlight}>
              <p style={styles.spotlightName}>{currentUserPayroll?.employeeName || user?.firstName || 'No Employee Selected'}</p>
              <p style={styles.spotlightMeta}>
                {currentUserPayroll?.role || '-'} • {currentUserPayroll?.department || '-'}
              </p>
              <p style={styles.spotlightMeta}>{currentUserPayroll?.email || user?.email || '-'}</p>
            </div>

            <div style={styles.metricGrid}>
              <div style={styles.metricCard}>
                <p style={styles.metricLabel}>Basic Salary</p>
                <p style={styles.metricValue}>{formatCurrency(currentUserPayroll?.basicSalary, currentUserPayroll?.currency)}</p>
              </div>
              <div style={styles.metricCard}>
                <p style={styles.metricLabel}>Allowances</p>
                <p style={styles.metricValue}>{formatCurrency(currentUserPayroll?.allowances, currentUserPayroll?.currency)}</p>
              </div>
              <div style={styles.metricCard}>
                <p style={styles.metricLabel}>Deductions</p>
                <p style={styles.metricValue}>{formatCurrency(currentUserPayroll?.deductions, currentUserPayroll?.currency)}</p>
              </div>
              <div style={styles.metricCard}>
                <p style={styles.metricLabel}>Net Salary</p>
                <p style={styles.metricValue}>{formatCurrency(currentUserPayroll?.netSalary, currentUserPayroll?.currency)}</p>
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Tax Structure</h3>
              <p style={styles.sectionSubtitle}>Current tax configuration surfaced in a readable business format.</p>
              {taxStructure ? (
                <div style={styles.taxList}>
                  <div style={styles.taxRow}>
                    <span style={styles.taxLabel}>Name</span>
                    <span>{taxStructure?.name || taxStructure?.title || '-'}</span>
                  </div>
                  <div style={styles.taxRow}>
                    <span style={styles.taxLabel}>Type</span>
                    <span>{taxStructure?.type || '-'}</span>
                  </div>
                  <div style={styles.taxRow}>
                    <span style={styles.taxLabel}>Rate</span>
                    <span>{taxStructure?.rate != null ? `${taxStructure.rate}%` : '-'}</span>
                  </div>
                  <div style={styles.taxRow}>
                    <span style={styles.taxLabel}>Status</span>
                    <span>{taxStructure?.status || '-'}</span>
                  </div>
                  <div style={{ ...styles.taxRow, borderBottom: 'none', paddingBottom: 0 }}>
                    <span style={styles.taxLabel}>Description</span>
                    <span style={{ textAlign: 'right' }}>{taxStructure?.description || '-'}</span>
                  </div>
                </div>
              ) : (
                <p style={{ margin: '1rem 0 0 0', color: '#64748b' }}>No tax structure available.</p>
              )}
            </div>
          </div>
        </div>

        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <div>
              <h3 style={styles.sectionTitle}>Employee Payroll Directory</h3>
              <p style={styles.sectionSubtitle}>Structured payroll records for employees, roles, departments, and salary values.</p>
            </div>
            <input
              type="text"
              placeholder="Search employee, role, department"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Employee</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Department</th>
                  <th style={styles.th}>Compensation</th>
                  <th style={styles.th}>Net Salary</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Updated</th>
                </tr>
              </thead>
              <tbody>
                {payrollRows.map((record) => (
                  <tr key={record.id}>
                    <td style={styles.td}>
                      <div style={styles.employeeCell}>
                        <p style={styles.employeeName}>{record.employeeName}</p>
                        <p style={styles.employeeEmail}>{record.email}</p>
                      </div>
                    </td>
                    <td style={styles.td}>{record.role}</td>
                    <td style={styles.td}>{record.department}</td>
                    <td style={styles.td}>
                      <div style={styles.amountPrimary}>{formatCurrency(record.grossSalary, record.currency)}</div>
                      <div style={styles.amountMuted}>
                        Basic {formatCurrency(record.basicSalary, record.currency)} • Deduction {formatCurrency(record.deductions, record.currency)}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.amountPrimary}>{formatCurrency(record.netSalary, record.currency)}</div>
                      <div style={styles.amountMuted}>Allowances {formatCurrency(record.allowances, record.currency)}</div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.statusBadge(record.status)}>{record.status}</span>
                    </td>
                    <td style={styles.td}>{formatDate(record.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!payrollRows.length && <div style={styles.emptyState}>No payroll records found for the current search.</div>}
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default Taxasion;
