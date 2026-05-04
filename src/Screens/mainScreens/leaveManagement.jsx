import { useEffect, useMemo, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';

const LeaveManagement = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const isUuidLike = (value) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));

  const loadLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.leaves.list({ page: 1, limit: 100 });
      const rawList = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
      const employeeLeaves = rawList.filter((leave) => String(leave.user?.role || '').toLowerCase() === 'employee');
      setRecords(employeeLeaves);
    } catch (_err) {
      setError('Unable to load leave requests. Make sure you are logged in with HR or Admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const updateStatus = async (id, status) => {
    if (!isUuidLike(id)) {
      setError('Invalid Leave ID.');
      return;
    }

    setActionLoading(true);
    setError('');
    try {
      await restService.leaves.updateStatus(id, { status });
      setRecords((prev) => prev.map((record) => (record.id === id ? { ...record, status } : record)));
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update leave status.');
    } finally {
      setActionLoading(false);
    }
  };

  const normalizedRows = records.map((row, index) => {
    const userObj = row.user || {};
    const fullName = `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || 'Staff Member';

    return {
      id: row.id || index,
      name: fullName,
      email: userObj.email || '-',
      leaveType: row.leaveType || '-',
      startDate: row.startDate || '-',
      endDate: row.endDate || '-',
      reason: row.reason || '-',
      status: String(row.status || 'pending').toLowerCase(),
    };
  });

  const filteredRows = useMemo(
    () =>
      normalizedRows.filter(
        (row) =>
          row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          row.leaveType.toLowerCase().includes(searchQuery.toLowerCase()) ||
          row.status.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [normalizedRows, searchQuery]
  );

  const statusStyle = (status) => {
    if (status === 'approved') return { background: '#d1fae5', color: '#065f46' };
    if (status === 'rejected') return { background: '#fee2e2', color: '#991b1b' };
    return { background: '#fef3c7', color: '#92400e' };
  };

  const getActionButtons = (row) => {
    const actions = [];

    if (row.status !== 'approved') {
      actions.push({
        key: 'approved',
        label: 'Approve',
        background: '#22c55e',
        shadow: '0 2px 4px rgba(34,197,94,0.3)',
      });
    }

    if (row.status !== 'rejected') {
      actions.push({
        key: 'rejected',
        label: 'Reject',
        background: '#ef4444',
        shadow: '0 2px 4px rgba(239,68,68,0.3)',
      });
    }

    return actions;
  };

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString();
  };

  return (
    <Layout>
      <div style={{ padding: '2rem', background: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#111827' }}>
            Leave Management
          </h1>
          <p style={{ margin: '0.35rem 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
            Review, approve, reject, and update employee leave requests. Employees will see the latest status from the API.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '0.85rem 1.25rem',
              borderRadius: '10px',
              marginBottom: '1.5rem',
              fontWeight: 500,
              fontSize: '0.9rem',
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            background: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 4px 24px -4px rgba(0,0,0,0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid #f3f4f6',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
                Employee Leave Requests
              </span>
              {!loading && (
                <span
                  style={{
                    marginLeft: '0.75rem',
                    background: '#ede9fe',
                    color: '#7c3aed',
                    padding: '0.15rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {filteredRows.length} request{filteredRows.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <input
              type="text"
              placeholder="Search employee, type or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '0.875rem',
                outline: 'none',
                width: '260px',
                background: '#f9fafb',
              }}
            />
          </div>

          {loading ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#9ca3af' }}>
              Loading leave requests...
            </div>
          ) : filteredRows.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#9ca3af' }}>
              No employee leave requests found.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Employee', 'Leave Type', 'Duration', 'Reason', 'Status', 'Actions'].map((col) => (
                      <th
                        key={col}
                        style={{
                          padding: '0.875rem 1.5rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: '#6b7280',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      style={{
                        borderTop: '1px solid #f3f4f6',
                        background: idx % 2 === 0 ? '#fff' : '#fafafa',
                        transition: 'background 0.15s',
                      }}
                    >
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ fontWeight: 700, color: '#111827', fontSize: '0.9rem' }}>{row.name}</div>
                        <div style={{ color: '#9ca3af', fontSize: '0.78rem', marginTop: '0.1rem' }}>{row.email}</div>
                      </td>

                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span
                          style={{
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '999px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            textTransform: 'capitalize',
                          }}
                        >
                          {row.leaveType}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#374151', whiteSpace: 'nowrap' }}>
                        {formatDate(row.startDate)} to {formatDate(row.endDate)}
                      </td>

                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#6b7280', maxWidth: '220px' }}>
                        <span title={row.reason} style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {row.reason}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span
                          style={{
                            ...statusStyle(row.status),
                            padding: '0.25rem 0.75rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                          }}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {getActionButtons(row).map((action) => (
                            <button
                              key={action.key}
                              onClick={() => updateStatus(row.id, action.key)}
                              disabled={actionLoading}
                              style={{
                                background: action.background,
                                color: '#fff',
                                border: 'none',
                                padding: '0.4rem 0.85rem',
                                borderRadius: '8px',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                cursor: actionLoading ? 'not-allowed' : 'pointer',
                                boxShadow: action.shadow,
                                opacity: actionLoading ? 0.7 : 1,
                              }}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default LeaveManagement;
