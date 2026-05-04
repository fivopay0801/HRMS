import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const JobApplicants = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [interviewForm, setInterviewForm] = useState({ date: '', time: '', interviewer: '', notes: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    education: '',
    experience: '',
    skills: [],
    resume: null,
    hasReferral: false,
    referrerName: '',
    referrerEmployeeId: '',
    referralCode: '',
    referrerContact: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const user = authStorage.getUser();

  // Load applicants data
  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.applicants.list();
      setApplicants(response?.data || response || []);
    } catch (err) {
      console.error('Error loading applicants:', err);
      setError('Unable to load applicants. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  // Filter applicants
  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const matchesSearch =
        applicant.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.phone?.includes(searchQuery);
      const matchesStatus = statusFilter === 'all' || applicant.status === statusFilter;
      const matchesRole = roleFilter === 'all' || applicant.role === roleFilter;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [applicants, searchQuery, statusFilter, roleFilter]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: applicants.length,
      shortlisted: applicants.filter((a) => a.status === 'shortlisted').length,
      interview: applicants.filter((a) => a.status === 'interview').length,
      rejected: applicants.filter((a) => a.status === 'rejected').length,
      hired: applicants.filter((a) => a.status === 'hired').length,
    };
  }, [applicants]);

  // Unique roles for filter
  const uniqueRoles = useMemo(() => {
    return [...new Set(applicants.map((a) => a.role).filter(Boolean))];
  }, [applicants]);

  // Status flow configuration
  const statusFlow = {
    applied: { next: 'shortlisted', label: 'Shortlist', color: '#6b7280' },
    shortlisted: { next: 'interview', label: 'Schedule Interview', color: '#3b82f6' },
    interview: { next: 'selected', label: 'Select', color: '#f59e0b' },
    selected: { next: 'hired', label: 'Hire', color: '#10b981' },
    hired: { next: null, label: 'Hired', color: '#22c55e' },
    rejected: { next: null, label: 'Rejected', color: '#ef4444' },
  };

  // Status colors
  const statusColors = {
    applied: { bg: '#f3f4f6', text: '#6b7280', label: 'Applied' },
    shortlisted: { bg: '#dbeafe', text: '#3b82f6', label: 'Shortlisted' },
    interview: { bg: '#fef3c7', text: '#f59e0b', label: 'Interview' },
    selected: { bg: '#d1fae5', text: '#10b981', label: 'Selected' },
    hired: { bg: '#dcfce7', text: '#22c55e', label: 'Hired' },
    rejected: { bg: '#fee2e2', text: '#ef4444', label: 'Rejected' },
  };

  // Handle status update
  const handleStatusUpdate = async (applicantId, newStatus) => {
    setActionLoading(true);
    try {
      await restService.applicants.updateStatus(applicantId, { status: newStatus });
      await loadApplicants();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle reject
  const handleReject = async (applicantId) => {
    if (!confirm('Are you sure you want to reject this applicant?')) return;
    await handleStatusUpdate(applicantId, 'rejected');
  };

  // Handle schedule interview
  const handleScheduleInterview = async () => {
    if (!interviewForm.date || !interviewForm.time) {
      alert('Please fill date and time');
      return;
    }
    setActionLoading(true);
    try {
      await restService.applicants.scheduleInterview(selectedApplicant.id, interviewForm);
      await handleStatusUpdate(selectedApplicant.id, 'interview');
      setShowScheduleModal(false);
      setInterviewForm({ date: '', time: '', interviewer: '', notes: '' });
    } catch (err) {
      console.error('Error scheduling interview:', err);
      alert('Failed to schedule interview');
    } finally {
      setActionLoading(false);
    }
  };

  // Validate add applicant form
  const validateAddForm = () => {
    const errors = {};
    
    if (!addForm.name.trim()) errors.name = 'Name is required';
    if (!addForm.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(addForm.email)) errors.email = 'Invalid email format';
    if (!addForm.phone.trim()) errors.phone = 'Phone is required';
    if (!addForm.role.trim()) errors.role = 'Role is required';
    if (!addForm.education.trim()) errors.education = 'Education is required';
    if (!addForm.experience.trim()) errors.experience = 'Experience is required';
    if (!addForm.resume) errors.resume = 'Resume is required';
    
    if (addForm.hasReferral) {
      if (!addForm.referrerName.trim()) errors.referrerName = 'Referrer name is required';
      if (!addForm.referrerEmployeeId.trim()) errors.referrerEmployeeId = 'Employee ID is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle add applicant submit
  const handleAddApplicant = async () => {
    if (!validateAddForm()) return;
    
    setActionLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', addForm.name);
      formData.append('email', addForm.email);
      formData.append('phone', addForm.phone);
      formData.append('role', addForm.role);
      formData.append('education', addForm.education);
      formData.append('experience', addForm.experience);
      formData.append('skills', addForm.skills.join(','));
      if (addForm.resume) formData.append('resume', addForm.resume);
      formData.append('hasReferral', addForm.hasReferral);
      if (addForm.hasReferral) {
        formData.append('referrerName', addForm.referrerName);
        formData.append('referrerEmployeeId', addForm.referrerEmployeeId);
        if (addForm.referralCode) formData.append('referralCode', addForm.referralCode);
        if (addForm.referrerContact) formData.append('referrerContact', addForm.referrerContact);
      }
      
      await restService.applicants.create(formData);
      await loadApplicants();
      setShowAddModal(false);
      setAddForm({
        name: '',
        email: '',
        phone: '',
        role: '',
        education: '',
        experience: '',
        skills: '',
        resume: null,
        hasReferral: false,
        referrerName: '',
        referrerEmployeeId: '',
        referralCode: '',
        referrerContact: '',
      });
      setFormErrors({});
    } catch (err) {
      console.error('Error adding applicant:', err);
      alert('Failed to add applicant');
    } finally {
      setActionLoading(false);
    }
  };

  // Reset add form
  const resetAddForm = () => {
    setAddForm({
      name: '',
      email: '',
      phone: '',
      role: '',
      education: '',
      experience: '',
      skills: '',
      resume: null,
      hasReferral: false,
      referrerName: '',
      referrerEmployeeId: '',
      referralCode: '',
      referrerContact: '',
    });
    setFormErrors({});
  };

  // View applicant details
  const viewDetails = (applicant) => {
    setSelectedApplicant(applicant);
    setShowDetailModal(true);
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
    addButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1.25rem',
      background: '#8b5cf6',
      border: 'none',
      borderRadius: '10px',
      color: '#ffffff',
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
    applicantCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    applicantAvatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: '#8b5cf6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontSize: '1rem',
      fontWeight: '600',
    },
    applicantInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    applicantName: {
      fontWeight: '600',
      color: '#1f2937',
    },
    applicantEmail: {
      fontSize: '0.8rem',
      color: '#6b7280',
    },
    statusBadge: (status) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.375rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600',
      background: statusColors[status]?.bg || '#f3f4f6',
      color: statusColors[status]?.text || '#6b7280',
    }),
    actionsCell: {
      display: 'flex',
      gap: '0.5rem',
    },
    actionBtn: (color) => ({
      padding: '0.375rem 0.75rem',
      border: 'none',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600',
      cursor: 'pointer',
      background: color,
      color: '#ffffff',
    }),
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
    timeline: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    timelineItem: (isActive) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.75rem',
      borderRadius: '8px',
      background: isActive ? '#f3f4f6' : 'transparent',
    }),
    timelineDot: (isActive) => ({
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      background: isActive ? '#8b5cf6' : '#e5e7eb',
    }),
    timelineLabel: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#1f2937',
    },
    formGroup: {
      marginBottom: '1rem',
    },
    formLabel: {
      display: 'block',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '0.5rem',
    },
    formInput: {
      width: '100%',
      padding: '0.75rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.875rem',
    },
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
    submitBtn: {
      padding: '0.625rem 1.25rem',
      border: 'none',
      borderRadius: '8px',
      background: '#8b5cf6',
      color: '#ffffff',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
    },
    sectionTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '1rem',
      paddingBottom: '0.5rem',
      borderBottom: '2px solid #f3f4f6',
    },
    radioGroup: {
      display: 'flex',
      gap: '1.5rem',
      marginBottom: '1rem',
    },
    radioLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.875rem',
      color: '#374151',
      cursor: 'pointer',
    },
    radioInput: {
      cursor: 'pointer',
    },
    helperText: {
      fontSize: '0.75rem',
      color: '#6b7280',
      marginTop: '0.25rem',
      fontStyle: 'italic',
    },
    errorText: {
      fontSize: '0.75rem',
      color: '#ef4444',
      marginTop: '0.25rem',
    },
    fileInput: {
      width: '100%',
      padding: '0.5rem',
      border: '1px dashed #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.875rem',
      cursor: 'pointer',
    },
    largeModalContent: {
      background: '#ffffff',
      borderRadius: '16px',
      width: '90%',
      maxWidth: '800px',
      maxHeight: '90vh',
      overflow: 'auto',
    },
    selectedSkills: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.5rem',
      marginTop: '0.5rem',
      minHeight: '32px',
    },
    skillTag: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.25rem 0.5rem',
      background: '#8b5cf6',
      color: '#ffffff',
      borderRadius: '4px',
      fontSize: '0.875rem',
    },
    skillRemove: {
      background: 'none',
      border: 'none',
      color: '#ffffff',
      fontSize: '1rem',
      cursor: 'pointer',
      padding: '0',
      lineHeight: '1',
    },
  };

  return (
    <Layout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>Job Applicants</h1>
            <p style={styles.headerSubtitle}>Manage candidates through the hiring pipeline</p>
          </div>
          <button style={styles.addButton} onClick={() => setShowAddModal(true)}>+ Add Applicant</button>
        </div>

        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard('#8b5cf6')}>
            <div style={styles.statLabel}>Total Applicants</div>
            <div style={styles.statValue}>{stats.total}</div>
          </div>
          <div style={styles.statCard('#3b82f6')}>
            <div style={styles.statLabel}>Shortlisted</div>
            <div style={styles.statValue}>{stats.shortlisted}</div>
          </div>
          <div style={styles.statCard('#f59e0b')}>
            <div style={styles.statLabel}>Interview</div>
            <div style={styles.statValue}>{stats.interview}</div>
          </div>
          <div style={styles.statCard('#22c55e')}>
            <div style={styles.statLabel}>Hired</div>
            <div style={styles.statValue}>{stats.hired}</div>
          </div>
          <div style={styles.statCard('#ef4444')}>
            <div style={styles.statLabel}>Rejected</div>
            <div style={styles.statValue}>{stats.rejected}</div>
          </div>
        </div>

        {/* Filters */}
        <div style={styles.filtersCard}>
          <div style={styles.searchBox}>
            <span>🔍</span>
            <input
              type="text"
              style={styles.searchInput}
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            style={styles.filterSelect}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="applied">Applied</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview">Interview</option>
            <option value="selected">Selected</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            style={styles.filterSelect}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            {uniqueRoles.map((role) => (
              <option key={role} value={role}>
                {role}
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
          ) : filteredApplicants.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
              <div>No applicants found</div>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Candidate</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Experience</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Applied Date</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplicants.map((applicant) => (
                  <tr key={applicant.id}>
                    <td style={styles.td}>
                      <div style={styles.applicantCell}>
                        <div style={styles.applicantAvatar}>
                          {applicant.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={styles.applicantInfo}>
                          <div style={styles.applicantName}>{applicant.name}</div>
                          <div style={styles.applicantEmail}>{applicant.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>{applicant.role || '-'}</td>
                    <td style={styles.td}>{applicant.experience || '-'}</td>
                    <td style={styles.td}>
                      <span style={styles.statusBadge(applicant.status)}>
                        {statusColors[applicant.status]?.label || applicant.status}
                      </span>
                    </td>
                    <td style={styles.td}>{formatDate(applicant.appliedDate)}</td>
                    <td style={styles.td}>
                      <div style={styles.actionsCell}>
                        <button
                          style={styles.iconBtn}
                          onClick={() => viewDetails(applicant)}
                          title="View Details"
                        >
                          👁
                        </button>
                        {statusFlow[applicant.status]?.next && (
                          <>
                            {applicant.status === 'shortlisted' ? (
                              <button
                                style={styles.actionBtn('#f59e0b')}
                                onClick={() => {
                                  setSelectedApplicant(applicant);
                                  setShowScheduleModal(true);
                                }}
                                disabled={actionLoading}
                              >
                                Schedule
                              </button>
                            ) : (
                              <button
                                style={styles.actionBtn(statusFlow[applicant.status].color)}
                                onClick={() =>
                                  handleStatusUpdate(applicant.id, statusFlow[applicant.status].next)
                                }
                                disabled={actionLoading}
                              >
                                {statusFlow[applicant.status].label}
                              </button>
                            )}
                          </>
                        )}
                        {applicant.status !== 'rejected' && applicant.status !== 'hired' && (
                          <button
                            style={styles.actionBtn('#ef4444')}
                            onClick={() => handleReject(applicant.id)}
                            disabled={actionLoading}
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Modal */}
        {showDetailModal && selectedApplicant && (
          <div style={styles.modalOverlay} onClick={() => setShowDetailModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Applicant Details</h2>
                <button style={styles.modalCloseBtn} onClick={() => setShowDetailModal(false)}>
                  ×
                </button>
              </div>
              <div style={styles.modalBody}>
                <div style={styles.detailGrid}>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Full Name</div>
                    <div style={styles.detailValue}>{selectedApplicant.name}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Email</div>
                    <div style={styles.detailValue}>{selectedApplicant.email}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Phone</div>
                    <div style={styles.detailValue}>{selectedApplicant.phone || '-'}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Applied Role</div>
                    <div style={styles.detailValue}>{selectedApplicant.role || '-'}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Experience</div>
                    <div style={styles.detailValue}>{selectedApplicant.experience || '-'}</div>
                  </div>
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Applied Date</div>
                    <div style={styles.detailValue}>{formatDate(selectedApplicant.appliedDate)}</div>
                  </div>
                </div>

                <div style={styles.detailSection}>
                  <div style={styles.detailLabel}>Skills</div>
                  <div style={styles.detailValue}>
                    {selectedApplicant.skills?.join(', ') || '-'}
                  </div>
                </div>

                <div style={styles.detailSection}>
                  <div style={styles.detailLabel}>Education</div>
                  <div style={styles.detailValue}>{selectedApplicant.education || '-'}</div>
                </div>

                <div style={styles.detailSection}>
                  <div style={styles.detailLabel}>Status Timeline</div>
                  <div style={styles.timeline}>
                    {['applied', 'shortlisted', 'interview', 'selected', 'hired'].map((status) => {
                      const isActive =
                        ['applied', 'shortlisted', 'interview', 'selected', 'hired'].indexOf(
                          selectedApplicant.status
                        ) >=
                        ['applied', 'shortlisted', 'interview', 'selected', 'hired'].indexOf(status);
                      const isCurrent = selectedApplicant.status === status;
                      return (
                        <div key={status} style={styles.timelineItem(isActive)}>
                          <div
                            style={{
                              ...styles.timelineDot(isActive),
                              background: isCurrent ? '#8b5cf6' : isActive ? '#22c55e' : '#e5e7eb',
                            }}
                          />
                          <span style={styles.timelineLabel}>
                            {statusColors[status]?.label || status}
                            {isCurrent && ' (Current)'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {selectedApplicant.notes && (
                  <div style={styles.detailSection}>
                    <div style={styles.detailLabel}>Notes</div>
                    <div style={styles.detailValue}>{selectedApplicant.notes}</div>
                  </div>
                )}
              </div>
              <div style={styles.modalFooter}>
                <button style={styles.cancelBtn} onClick={() => setShowDetailModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Schedule Interview Modal */}
        {showScheduleModal && (
          <div style={styles.modalOverlay} onClick={() => setShowScheduleModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Schedule Interview</h2>
                <button style={styles.modalCloseBtn} onClick={() => setShowScheduleModal(false)}>
                  ×
                </button>
              </div>
              <div style={styles.modalBody}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Candidate</label>
                  <input
                    type="text"
                    style={styles.formInput}
                    value={selectedApplicant?.name || ''}
                    disabled
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Interview Date *</label>
                  <input
                    type="date"
                    style={styles.formInput}
                    value={interviewForm.date}
                    onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Interview Time *</label>
                  <input
                    type="time"
                    style={styles.formInput}
                    value={interviewForm.time}
                    onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Interviewer</label>
                  <input
                    type="text"
                    style={styles.formInput}
                    placeholder="Enter interviewer name"
                    value={interviewForm.interviewer}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, interviewer: e.target.value })
                    }
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Notes</label>
                  <textarea
                    style={{ ...styles.formInput, minHeight: '80px', resize: 'vertical' }}
                    placeholder="Add any notes..."
                    value={interviewForm.notes}
                    onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div style={styles.modalFooter}>
                <button style={styles.cancelBtn} onClick={() => setShowScheduleModal(false)}>
                  Cancel
                </button>
                <button
                  style={styles.submitBtn}
                  onClick={handleScheduleInterview}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Scheduling...' : 'Schedule Interview'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Applicant Modal */}
        {showAddModal && (
          <div style={styles.modalOverlay} onClick={() => { setShowAddModal(false); resetAddForm(); }}>
            <div style={styles.largeModalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Add New Applicant</h2>
                <button style={styles.modalCloseBtn} onClick={() => { setShowAddModal(false); resetAddForm(); }}>
                  ×
                </button>
              </div>
              <div style={styles.modalBody}>
                {/* Basic Details Section */}
                <div style={styles.sectionTitle}>Basic Details</div>
                <div style={styles.detailGrid}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Full Name *</label>
                    <input
                      type="text"
                      style={styles.formInput}
                      placeholder="Enter full name"
                      value={addForm.name}
                      onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    />
                    {formErrors.name && <div style={styles.errorText}>{formErrors.name}</div>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Email *</label>
                    <input
                      type="email"
                      style={styles.formInput}
                      placeholder="Enter email address"
                      value={addForm.email}
                      onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    />
                    {formErrors.email && <div style={styles.errorText}>{formErrors.email}</div>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Phone *</label>
                    <input
                      type="tel"
                      style={styles.formInput}
                      placeholder="Enter phone number"
                      value={addForm.phone}
                      onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    />
                    {formErrors.phone && <div style={styles.errorText}>{formErrors.phone}</div>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Applied Role *</label>
                    <input
                      type="text"
                      style={styles.formInput}
                      placeholder="Enter role applied for"
                      value={addForm.role}
                      onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                    />
                    {formErrors.role && <div style={styles.errorText}>{formErrors.role}</div>}
                  </div>
                </div>

                {/* Education Section */}
                <div style={styles.sectionTitle}>Education</div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Highest Qualification *</label>
                  <select
                    style={styles.formInput}
                    value={addForm.education}
                    onChange={(e) => setAddForm({ ...addForm, education: e.target.value })}
                  >
                    <option value="">Select qualification</option>
                    <option value="10th">10th / SSC</option>
                    <option value="12th">12th / HSC</option>
                    <option value="Diploma">Diploma</option>
                    <option value="BCA">BCA</option>
                    <option value="BSc">B.Sc</option>
                    <option value="BCom">B.Com</option>
                    <option value="BA">B.A</option>
                    <option value="BTech">B.Tech / B.E</option>
                    <option value="BBA">BBA</option>
                    <option value="MCA">MCA</option>
                    <option value="MSc">M.Sc</option>
                    <option value="MCom">M.Com</option>
                    <option value="MA">M.A</option>
                    <option value="MTech">M.Tech / M.E</option>
                    <option value="MBA">MBA</option>
                    <option value="PhD">PhD</option>
                    <option value="Other">Other</option>
                  </select>
                  {formErrors.education && <div style={styles.errorText}>{formErrors.education}</div>}
                </div>

                {/* Experience Section */}
                <div style={styles.sectionTitle}>Experience</div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Years of Experience *</label>
                  <input
                    type="text"
                    style={styles.formInput}
                    placeholder="e.g., 2 years, 3.5 years"
                    value={addForm.experience}
                    onChange={(e) => setAddForm({ ...addForm, experience: e.target.value })}
                  />
                  {formErrors.experience && <div style={styles.errorText}>{formErrors.experience}</div>}
                </div>

                {/* Skills Section */}
                <div style={styles.sectionTitle}>Skills</div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Technical Skills</label>
                  <select
                    style={styles.formInput}
                    value=""
                    onChange={(e) => {
                      if (e.target.value && !addForm.skills.includes(e.target.value)) {
                        setAddForm({ ...addForm, skills: [...addForm.skills, e.target.value] });
                      }
                    }}
                  >
                    <option value="">Select skills to add</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="TypeScript">TypeScript</option>
                    <option value="React">React</option>
                    <option value="Angular">Angular</option>
                    <option value="Vue.js">Vue.js</option>
                    <option value="Node.js">Node.js</option>
                    <option value="Express">Express</option>
                    <option value="Python">Python</option>
                    <option value="Django">Django</option>
                    <option value="Flask">Flask</option>
                    <option value="Java">Java</option>
                    <option value="Spring Boot">Spring Boot</option>
                    <option value="C#">C#</option>
                    <option value=".NET">.NET</option>
                    <option value="PHP">PHP</option>
                    <option value="Laravel">Laravel</option>
                    <option value="SQL">SQL</option>
                    <option value="MongoDB">MongoDB</option>
                    <option value="PostgreSQL">PostgreSQL</option>
                    <option value="MySQL">MySQL</option>
                    <option value="AWS">AWS</option>
                    <option value="Azure">Azure</option>
                    <option value="Docker">Docker</option>
                    <option value="Kubernetes">Kubernetes</option>
                    <option value="Git">Git</option>
                    <option value="CI/CD">CI/CD</option>
                  </select>
                  <div style={styles.selectedSkills}>
                    {addForm.skills.map((skill, index) => (
                      <span key={index} style={styles.skillTag}>
                        {skill}
                        <button
                          type="button"
                          style={styles.skillRemove}
                          onClick={() => {
                            const newSkills = addForm.skills.filter((_, i) => i !== index);
                            setAddForm({ ...addForm, skills: newSkills });
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div style={styles.helperText}>Select skills from dropdown above</div>
                </div>

                {/* Resume Upload Section */}
                <div style={styles.sectionTitle}>Resume</div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Upload Resume *</label>
                  <input
                    type="file"
                    style={styles.fileInput}
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setAddForm({ ...addForm, resume: e.target.files[0] })}
                  />
                  {formErrors.resume && <div style={styles.errorText}>{formErrors.resume}</div>}
                  <div style={styles.helperText}>Accepted formats: PDF, DOC, DOCX</div>
                </div>

                {/* Referral Section */}
                <div style={styles.sectionTitle}>Referral Information</div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Has someone referred you?</label>
                  <div style={styles.radioGroup}>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio"
                        style={styles.radioInput}
                        name="hasReferral"
                        checked={addForm.hasReferral === true}
                        onChange={() => setAddForm({ ...addForm, hasReferral: true })}
                      />
                      Yes
                    </label>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio"
                        style={styles.radioInput}
                        name="hasReferral"
                        checked={addForm.hasReferral === false}
                        onChange={() => setAddForm({ ...addForm, hasReferral: false })}
                      />
                      No
                    </label>
                  </div>
                  <div style={styles.helperText}>Enter details if you were referred by an employee</div>
                </div>

                {addForm.hasReferral && (
                  <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    <div style={styles.detailGrid}>
                      <div style={styles.formGroup}>
                        <label style={styles.formLabel}>Referrer Name *</label>
                        <input
                          type="text"
                          style={styles.formInput}
                          placeholder="Enter referrer's name"
                          value={addForm.referrerName}
                          onChange={(e) => setAddForm({ ...addForm, referrerName: e.target.value })}
                        />
                        {formErrors.referrerName && <div style={styles.errorText}>{formErrors.referrerName}</div>}
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.formLabel}>Referrer Employee ID *</label>
                        <input
                          type="text"
                          style={styles.formInput}
                          placeholder="Enter employee ID"
                          value={addForm.referrerEmployeeId}
                          onChange={(e) => setAddForm({ ...addForm, referrerEmployeeId: e.target.value })}
                        />
                        {formErrors.referrerEmployeeId && <div style={styles.errorText}>{formErrors.referrerEmployeeId}</div>}
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.formLabel}>Referral Code / Reference Number</label>
                        <input
                          type="text"
                          style={styles.formInput}
                          placeholder="Enter referral code (optional)"
                          value={addForm.referralCode}
                          onChange={(e) => setAddForm({ ...addForm, referralCode: e.target.value })}
                        />
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.formLabel}>Referrer Contact Number (Optional)</label>
                        <input
                          type="tel"
                          style={styles.formInput}
                          placeholder="Enter contact number"
                          value={addForm.referrerContact}
                          onChange={(e) => setAddForm({ ...addForm, referrerContact: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div style={styles.modalFooter}>
                <button 
                  style={styles.cancelBtn} 
                  onClick={() => { setShowAddModal(false); resetAddForm(); }}
                >
                  Cancel
                </button>
                <button
                  style={styles.submitBtn}
                  onClick={handleAddApplicant}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default JobApplicants;
