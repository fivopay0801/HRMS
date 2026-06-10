import { useCallback, useEffect, useMemo, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const ATTENDANCE_FILTERS = [
  { value: 'today', label: "Today's Attendance" },
  { value: 'yesterday', label: "Yesterday's Attendance" },
  { value: 'last8days', label: 'Last 8 Days Attendance' },
  { value: 'last15days', label: 'Last 15 Days Attendance' },
  { value: 'last30days', label: 'Last 30 Days Attendance' },
  { value: 'last60days', label: 'Last 60 Days Attendance' },
];

const getRecordDateValue = (record) =>
  record?.date ||
  record?.attendanceDate ||
  record?.createdAt ||
  record?.checkIn ||
  record?.checkInTime ||
  record?.updatedAt ||
  null;

const parseAttendanceDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  if (typeof value === 'string') {
    const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      return new Date(Number(year), Number(month) - 1, Number(day));
    }
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const toStartOfDay = (value) => {
  const date = parseAttendanceDate(value);
  if (!date) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const getRangeBounds = (filterValue) => {
  const today = toStartOfDay(new Date());
  const start = new Date(today);
  const end = new Date(today);

  switch (filterValue) {
    case 'yesterday':
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case 'last8days':
      start.setDate(start.getDate() - 7);
      break;
    case 'last15days':
      start.setDate(start.getDate() - 14);
      break;
    case 'last30days':
      start.setDate(start.getDate() - 29);
      break;
    case 'last60days':
      start.setDate(start.getDate() - 59);
      break;
    default:
      break;
  }

  return { start, end };
};

const filterRecordsByDateRange = (records, filterValue) => {
  const { start, end } = getRangeBounds(filterValue);

  return records.filter((record) => {
    const rawDate = getRecordDateValue(record);
    if (!rawDate) return false;

    const date = toStartOfDay(rawDate);
    if (!date) return false;

    return date >= start && date <= end;
  });
};

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const date = parseAttendanceDate(value);
  return !date
    ? String(value)
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const isPresentStatus = (status) => ['present', 'checked_in'].includes(String(status || '').toLowerCase());
const isLeaveStatus = (status) => ['on leave', 'leave'].includes(String(status || '').toLowerCase());
const isAbsentStatus = (status) => ['absent'].includes(String(status || '').toLowerCase());

// Check if today falls within a leave's date range (inclusive)
const isOnLeaveToday = (leave) => {
  const today = toStartOfDay(new Date());
  if (!today) return false;

  const startDate = toStartOfDay(leave?.startDate);
  const endDate = toStartOfDay(leave?.endDate);

  if (!startDate || !endDate) return false;

  return today >= startDate && today <= endDate;
};

const EmpAttendence = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('today');
  const [chartPeriod, setChartPeriod] = useState('today'); // 'today' or 'yesterday'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayRecords, setTodayRecords] = useState([]);
  const [yesterdayRecords, setYesterdayRecords] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [todayLeaves, setTodayLeaves] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'leave' or 'absent'
  const [modalData, setModalData] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const user = authStorage.getUser();
  const isManager = ['admin', 'hr'].includes(String(user?.role || '').toLowerCase());
  const toArray = (value) =>
    Array.isArray(value)
      ? value
      : Array.isArray(value?.data)
        ? value.data
        : Array.isArray(value?.records)
          ? value.records
          : [];

  const buildTodayAttendanceWithAbsentees = (employeeList, attendanceRecords) => {
    const today = toStartOfDay(new Date());
    const todayTime = today ? today.getTime() : null;
    const attendanceByUser = new Map();

    attendanceRecords.forEach((record) => {
      const userId = String(record?.userId || record?.user?.id || '');
      if (!userId) return;

      const attendanceDate = toStartOfDay(getRecordDateValue(record));
      if (!attendanceDate || attendanceDate.getTime() !== todayTime) return;

      const existingRecord = attendanceByUser.get(userId);
      const currentStamp =
        parseAttendanceDate(record?.checkIn || record?.createdAt || record?.updatedAt)?.getTime() || 0;
      const existingStamp =
        parseAttendanceDate(existingRecord?.checkIn || existingRecord?.createdAt || existingRecord?.updatedAt)?.getTime() || 0;

      if (!existingRecord || currentStamp >= existingStamp) {
        attendanceByUser.set(userId, record);
      }
    });

    return employeeList.map((employee, index) => {
      const userId = String(employee?.id || employee?._id || '');
      const attendanceRecord = attendanceByUser.get(userId);

      if (attendanceRecord) {
        return {
          ...attendanceRecord,
          user: attendanceRecord.user || employee,
          userId: attendanceRecord.userId || userId,
        };
      }

      return {
        id: `absent-${userId || index}`,
        userId,
        user: employee,
        date: today ? today.toISOString() : new Date().toISOString(),
        status: 'absent',
        checkIn: null,
        checkOut: null,
        createdAt: today ? today.toISOString() : new Date().toISOString(),
        updatedAt: today ? today.toISOString() : new Date().toISOString(),
      };
    });
  };
  const loadAttendanceData = useCallback(async (selectedFilter = attendanceFilter, showPageLoader = true) => {
    if (showPageLoader) {
      setLoading(true);
    } else {
      setFilterLoading(true);
    }
    setError('');
    try {
      const [todayRes, myRes, leavesRes, employeesRes] = await Promise.allSettled([
        isManager ? restService.attendance.today() : Promise.resolve([]),
        restService.attendance.me(),
        isManager ? restService.leaves.list({ status: 'approved', page: 1, limit: 500 }) : Promise.resolve([]),
        isManager ? restService.employees.list({ page: 1, limit: 500, status: 'active' }) : Promise.resolve([]),
      ]);
      const todayValue = todayRes.status === 'fulfilled' ? todayRes.value : [];
      const myValue = myRes.status === 'fulfilled' ? myRes.value : [];
      const leavesValue = leavesRes.status === 'fulfilled' ? leavesRes.value : [];
      const employeesValue = employeesRes.status === 'fulfilled' ? employeesRes.value : [];
      const todayRecordsArray = toArray(todayValue);
      const myRecordsArray = toArray(myValue);
      const leavesArray = toArray(leavesValue);
      const employeeList = toArray(employeesValue);

      // Filter only approved leaves, then check if today falls within the date range
      const approvedLeaves = leavesArray.filter((leave) =>
        String(leave?.status || '').toLowerCase() === 'approved'
      );
      const activeLeavesToday = approvedLeaves.filter(isOnLeaveToday);
      setTodayLeaves(activeLeavesToday);

      setMyRecords(myRecordsArray);

      // Set today's records with absentees for managers
      if (isManager && employeeList.length > 0) {
        const todayWithAbsent = buildTodayAttendanceWithAbsentees(employeeList, todayRecordsArray);
        setTodayRecords(todayWithAbsent);
        // Yesterday records are from the data already loaded (if available)
        // For now, use history data filtered to yesterday
        const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const yesterdayFiltered = todayRecordsArray.filter(r => r?.date === yesterdayStr);
        setYesterdayRecords(yesterdayFiltered.length > 0 ? yesterdayFiltered : []);
      } else {
        setTodayRecords(filterRecordsByDateRange(myRecordsArray, 'today'));
        setYesterdayRecords([]);
      }

      // Load historical data if non-today filter selected
      if (selectedFilter !== 'today' && isManager && employeeList.length > 0) {
        const historyResults = await Promise.allSettled(
          employeeList.map((employee) => restService.attendance.history(employee.id || employee._id))
        );
        const historyRecords = historyResults.flatMap((result, index) => {
          if (result.status !== 'fulfilled') return [];
          const employee = employeeList[index];
          return toArray(result.value).map((record) => ({
            ...record,
            user: record.user || employee,
            userId: record.userId || employee?.id || employee?._id,
          }));
        });
        setTodayRecords(filterRecordsByDateRange(historyRecords, selectedFilter));
      }
    } catch {
      setError('Unable to load attendance data');
    } finally {
      setLoading(false);
      setFilterLoading(false);
    }
  }, [attendanceFilter, isManager]);

  useEffect(() => {
    loadAttendanceData(attendanceFilter, attendanceFilter === 'today');
  }, [attendanceFilter, loadAttendanceData]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setError('');
    console.log('DEBUG: handleCheckIn called, user:', user);
    console.log('DEBUG: user.id:', user?.id, 'user.role:', user?.role);
    try {
      const response = await restService.attendance.checkIn();
      console.log('DEBUG: checkIn response:', response);
      await loadAttendanceData();
      // Show success message
      alert(`✅ Attendance marked as PRESENT for ${user?.firstName || 'HR'} at ${new Date().toLocaleTimeString()}`);
    } catch (err) {
      console.error('DEBUG: checkIn error:', err);
      console.error('DEBUG: error response:', err?.response);
      console.error('DEBUG: error message:', err?.response?.data?.message);
      setError(err?.response?.data?.message || 'Check-in failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setError('');
    console.log('DEBUG: handleCheckOut called');
    try {
      const response = await restService.attendance.checkOut();
      console.log('DEBUG: checkOut response:', response);
      await loadAttendanceData();
      alert('✅ Check-out successful!');
    } catch (err) {
      console.error('DEBUG: checkOut error:', err);
      console.error('DEBUG: checkOut error message:', err?.response?.data?.message);
      setError(err?.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'present' || normalized === 'checked_in') return '#22c55e';
    if (normalized === 'on leave' || normalized === 'leave') return '#f59e0b';
    if (normalized === 'absent' || normalized === 'checked_out') return '#ef4444';
    return '#6b7280';
  };

  const getAvatarColor = (name) => {
    const colors = ['#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const employees = useMemo(
    () =>
      todayRecords.map((record, index) => ({
        id: record.id || record._id || index,
        name:
          record.name ||
          `${record.firstName || record.user?.firstName || ''} ${record.lastName || record.user?.lastName || ''}`.trim() ||
          (record.userId === user?.id ? `${user?.firstName || ''} ${user?.lastName || ''}`.trim() : '') ||
          'Unknown',
        email: record.email || record.user?.email || (record.userId === user?.id ? user?.email || '-' : '-'),
        department:
          record.department ||
          record.user?.department ||
          (record.userId === user?.id ? user?.department || '-' : '-'),
        joinDate: formatDisplayDate(getRecordDateValue(record) || record.joinDate),
        status: record.status || (record.checkOut ? 'checked_out' : 'present'),
        avatar:
          record.avatar ||
          `${(record.firstName || record.user?.firstName || user?.firstName || 'U')[0]}${(record.lastName || record.user?.lastName || user?.lastName || '')[0]}`,
        checkInTime: record.checkIn || record.checkInTime,
        latitude: record.latitude,
        longitude: record.longitude,
        attendance_method: record.attendance_method || record.attendanceMethod,
      })),
    [todayRecords, user]
  );

  const selectedAttendanceFilter =
    ATTENDANCE_FILTERS.find((filterOption) => filterOption.value === attendanceFilter) || ATTENDANCE_FILTERS[0];

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'present') return matchesSearch && isPresentStatus(emp.status);
    if (activeTab === 'leave') return matchesSearch && isLeaveStatus(emp.status);
    if (activeTab === 'absent') return matchesSearch && isAbsentStatus(emp.status);
    return matchesSearch;
  });

  // Build employees on leave from today's active leave records (sorted by most recent)
  const employeesOnLeave = useMemo(() => {
    return todayLeaves
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
      .map((leave, index) => {
        const user = leave.user || {};
        const firstName = user.firstName || '';
        const lastName = user.lastName || '';
        const name = `${firstName} ${lastName}`.trim() || user.name || 'Unknown';
        return {
          id: leave.id || `leave-${index}`,
          userId: user.id || user._id,
          name: name,
          email: user.email || '-',
          department: user.department || '-',
          avatar: `${(firstName || 'U')[0]}${(lastName || '')[0]}`,
          status: 'on leave',
          leaveType: leave.leaveType || 'Leave',
          startDate: leave.startDate,
          endDate: leave.endDate,
          reason: leave.reason || '-',
        };
      });
  }, [todayLeaves]);

  const employeesAbsent = employees.filter((emp) =>
    isAbsentStatus(emp.status)
  );

  const handleSeeAll = async (type) => {
    setModalType(type);
    setModalOpen(true);
    setModalLoading(true);
    setModalError('');
    setModalData([]);

    try {
      if (type === 'leave') {
        // Fetch all approved leaves from API (without date filtering)
        const leavesResponse = await restService.leaves.list({ status: 'approved', page: 1, limit: 500 });
        const leavesList = toArray(leavesResponse);
        // Filter only approved leaves (in case API doesn't filter properly)
        const approvedLeaves = leavesList.filter((leave) =>
          String(leave?.status || '').toLowerCase() === 'approved'
        );
        // Enrich with employee details and sort by most recent
        const enrichedData = approvedLeaves
          .map((leave) => ({
            ...leave,
            name: leave.user?.name || `${leave.user?.firstName || ''} ${leave.user?.lastName || ''}`.trim() || 'Unknown',
            email: leave.user?.email || '-',
            department: leave.user?.department || '-',
            avatar: `${(leave.user?.firstName || 'U')[0]}${(leave.user?.lastName || '')[0]}`,
            leaveType: leave.leaveType || 'Annual Leave',
            startDate: leave.startDate,
            endDate: leave.endDate,
            reason: leave.reason || '-',
          }))
          .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
        setModalData(enrichedData);
      } else if (type === 'absent') {
        // Fetch employees who are absent today
        const employeesResponse = await restService.employees.list({ status: 'active', page: 1, limit: 500 });
        const employeeList = toArray(employeesResponse);
        const attendanceResponse = await restService.attendance.today();
        const attendanceList = toArray(attendanceResponse);

        const today = toStartOfDay(new Date());
        const todayTime = today ? today.getTime() : null;

        // Get IDs of employees who have attendance marked today
        const presentUserIds = new Set(
          attendanceList
            .filter((record) => {
              const recordDate = toStartOfDay(getRecordDateValue(record));
              return recordDate && recordDate.getTime() === todayTime;
            })
            .map((record) => String(record?.userId || record?.user?.id || ''))
            .filter(Boolean)
        );

        // Filter absent employees (active but no attendance record today)
        const absentEmployees = employeeList
          .filter((emp) => !presentUserIds.has(String(emp.id || emp._id)))
          .map((emp) => ({
            id: emp.id || emp._id,
            name: `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'Unknown',
            email: emp.email || '-',
            department: emp.department || '-',
            designation: emp.designation || '-',
            avatar: `${(emp.firstName || 'U')[0]}${(emp.lastName || '')[0]}`,
            phone: emp.mobile || emp.phone || '-',
            joinDate: emp.joinDate || '-',
          }));

        setModalData(absentEmployees);
      }
    } catch (err) {
      setModalError('Failed to load details. Please try again.');
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalType('');
    setModalData([]);
    setModalError('');
  };

  const hourlyData = useMemo(() => {
    const labels = ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];
    const buckets = labels.reduce((acc, label) => ({ ...acc, [label]: 0 }), {});
    const records = chartPeriod === 'today' ? todayRecords : yesterdayRecords;
    const targetDate = chartPeriod === 'today' ? new Date() : new Date(Date.now() - 86400000);
    const dateStr = targetDate.toISOString().slice(0, 10);

    records.forEach((record) => {
      const raw = record?.checkIn || record?.checkInTime;
      const recordDate = record?.date || record?.attendanceDate;
      if (!raw) return;
      // Only count if record matches target date
      if (recordDate && recordDate !== dateStr) return;
      const date = new Date(raw);
      if (Number.isNaN(date.getTime())) return;
      let hour = date.getHours();
      const suffix = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;
      const key = `${hour} ${suffix}`;
      if (buckets[key] !== undefined) buckets[key] += 1;
    });

    const max = Math.max(1, ...Object.values(buckets));
    const total = Object.values(buckets).reduce((a, b) => a + b, 0);

    return labels.map((time) => ({
      time,
      count: buckets[time],
      value: Math.round((buckets[time] / max) * 100) || 5, // Min 5% for visibility
      percentage: total > 0 ? Math.round((buckets[time] / total) * 100) : 0,
    }));
  }, [todayRecords, yesterdayRecords, chartPeriod]);

  const avgPunctuality = useMemo(() => {
    const onTimeCount = hourlyData.slice(0, 2).reduce((sum, h) => sum + h.count, 0); // 9-10 AM
    const total = hourlyData.reduce((sum, h) => sum + h.count, 0);
    return total > 0 ? Math.round((onTimeCount / total) * 100) : 0;
  }, [hourlyData]);

  const totalEmployeesCount = employees.length;
  const presentEmployeesCount = employees.filter((emp) => isPresentStatus(emp.status)).length;
  const absentEmployeesCount = Math.max(0, totalEmployeesCount - presentEmployeesCount);
  const attendanceRateValue = totalEmployeesCount ? (presentEmployeesCount / totalEmployeesCount) * 100 : 0;
  const attendanceRate = attendanceRateValue.toFixed(2);
  const trackerCircumference = 2 * Math.PI * 60;
  const trackerProgress = (Math.min(100, Math.max(0, attendanceRateValue)) / 100) * trackerCircumference;
  const myLatestRecord = myRecords[0] || null;
  const isCheckedIn = myLatestRecord && !myLatestRecord.checkOut;
  console.log('DEBUG: myRecords:', myRecords);
  console.log('DEBUG: myLatestRecord:', myLatestRecord);
  console.log('DEBUG: isCheckedIn:', isCheckedIn);
  console.log('DEBUG: actionLoading:', actionLoading);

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
      gridTemplateColumns: '1fr 280px',
      gap: '1rem',
      maxWidth: '100%',
      overflow: 'hidden',
    },
    leftColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
      minWidth: 0,
    },
    rightColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
    },
    statsRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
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
    chartControls: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      background: '#f3f4f6',
      borderRadius: '8px',
      padding: '0.25rem',
    },
    periodBtn: (isActive) => ({
      padding: '0.4rem 0.75rem',
      borderRadius: '6px',
      border: 'none',
      fontSize: '0.8rem',
      fontWeight: '500',
      cursor: 'pointer',
      background: isActive ? '#ffffff' : 'transparent',
      color: isActive ? '#1f2937' : '#6b7280',
      boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
    }),
    chartStats: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      marginBottom: '0.5rem',
      fontSize: '0.85rem',
      color: '#6b7280',
    },
    chartStatItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.35rem',
    },
    chartStatDivider: {
      color: '#e5e7eb',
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
      gap: '0.75rem',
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
      padding: '1.25rem',
      border: '1px solid #f3f4f6',
      maxWidth: '100%',
      overflow: 'hidden',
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
    filterSelect: {
      minWidth: '180px',
      maxWidth: '100%',
      padding: '0.5rem 0.75rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.8rem',
      color: '#374151',
      outline: 'none',
      cursor: 'pointer',
    },
    tableMeta: {
      margin: '0.35rem 0 0 0',
      fontSize: '0.82rem',
      color: '#6b7280',
    },
    tableWrapper: {
      overflowX: 'auto',
      overflowY: 'auto',
      maxHeight: '400px',
      width: '100%',
      scrollbarWidth: 'thin',
      scrollbarColor: '#cbd5e1 transparent',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '650px',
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
    // Modal styles
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      background: '#ffffff',
      borderRadius: '16px',
      width: '90%',
      maxWidth: '600px',
      maxHeight: '80vh',
      overflow: 'hidden',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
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
      cursor: 'pointer',
      fontSize: '1.5rem',
      color: '#9ca3af',
      padding: '0.25rem',
    },
    modalContent: {
      padding: '1.5rem',
      overflowY: 'auto',
      maxHeight: 'calc(80vh - 140px)',
    },
    modalList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    modalItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '1rem',
      background: '#f9fafb',
      borderRadius: '12px',
    },
    modalAvatar: (color) => ({
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      background: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '1rem',
      flexShrink: 0,
    }),
    modalInfo: {
      flex: 1,
    },
    modalName: {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    modalMeta: {
      fontSize: '0.875rem',
      color: '#6b7280',
      margin: '0.25rem 0 0 0',
    },
    modalBadge: (color) => ({
      padding: '0.375rem 0.75rem',
      background: color,
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#ffffff',
    }),
    modalEmpty: {
      textAlign: 'center',
      padding: '3rem 1.5rem',
      color: '#6b7280',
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
            <button style={styles.attendanceBtn} onClick={handleCheckIn} disabled={actionLoading || Boolean(isCheckedIn)}>
              <span>✅</span> {actionLoading ? 'Please wait...' : 'Mark Attendance'}
            </button>
            <button style={styles.addEmployeeBtn} onClick={handleCheckOut} disabled={actionLoading || !isCheckedIn}>
              <span>⏹️</span> {actionLoading ? 'Please wait...' : 'Mark Check Out'}
            </button>
          </div>
        </div>
        {loading && <p>Loading attendance...</p>}
        {!loading && filterLoading && <p>Updating attendance range...</p>}
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        {/* Main Grid */}
        <div style={styles.mainGrid}>
          {/* Left Column */}
          <div style={styles.leftColumn}>
            {/* Stats Row */}
            <div style={styles.statsRow}>
              <div style={styles.statCard}>
                <div style={styles.statHeader}>
                  <h3 style={styles.statTitle}>{selectedAttendanceFilter.label}</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
                <p style={styles.statValue}>{filteredEmployees.length}</p>
                <p style={styles.statLabel}>{attendanceFilter === 'today' ? 'Employees in Building' : 'Attendance Records'}</p>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statHeader}>
                  <h3 style={styles.statTitle}>{selectedAttendanceFilter.label} Performance</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
                <div style={styles.statPercentage}>
                  <span style={styles.percentageValue}>{attendanceRate}%</span>
                  <span style={styles.percentageChange}>{attendanceFilter === 'today' ? 'Today' : 'Selected Range'}</span>
                </div>
                <p style={styles.statLabel}>Live Attendance Rate</p>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statHeader}>
                  <h3 style={styles.statTitle}>Today's Absent Employees</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>⋮</button>
                </div>
                <p style={styles.statValue}>{employeesAbsent.length}</p>
                <p style={styles.statLabel}>Not Marked Attendance</p>
              </div>
            </div>

            {/* Performance Chart */}
            <div style={styles.chartCard}>
              <div style={styles.chartHeader}>
                <h3 style={styles.chartTitle}>Check-in Distribution</h3>
                <div style={styles.chartControls}>
                  <button
                    style={styles.periodBtn(chartPeriod === 'today')}
                    onClick={() => setChartPeriod('today')}
                  >
                    Today
                  </button>
                  <button
                    style={styles.periodBtn(chartPeriod === 'yesterday')}
                    onClick={() => setChartPeriod('yesterday')}
                  >
                    Yesterday
                  </button>
                </div>
              </div>
              <div style={styles.chartStats}>
                <span style={styles.chartStatItem}>
                  <strong>{avgPunctuality}%</strong> On-time (9-10 AM)
                </span>
                <span style={styles.chartStatDivider}>|</span>
                <span style={styles.chartStatItem}>
                  <strong>{hourlyData.reduce((sum, h) => sum + h.count, 0)}</strong> Total Check-ins
                </span>
              </div>
              <div style={{ position: 'relative', paddingLeft: '2.5rem', marginTop: '1rem' }}>
                <div style={styles.yAxisLabels}>
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>
                <div style={styles.barChartContainer}>
                  {hourlyData.map((data, index) => (
                    <div key={index} style={styles.barWrapper}>
                      <div style={styles.bar(data.value, data.count > 0)}>
                        {data.count > 0 && (
                          <div style={styles.barTooltip}>{data.count} employees ({data.percentage}%)</div>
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
                <div>
                  <h3 style={styles.tableTitle}>Employees Attendances</h3>
                  <p style={styles.tableMeta}>{selectedAttendanceFilter.label}</p>
                </div>
                <div style={styles.tabsContainer}>
                  <button style={styles.tab(activeTab === 'all')} onClick={() => setActiveTab('all')}>All</button>
                  <button style={styles.tab(activeTab === 'present')} onClick={() => setActiveTab('present')}>Present</button>
                  <button style={styles.tab(activeTab === 'leave')} onClick={() => setActiveTab('leave')}>On Leave</button>
                  <select
                    value={attendanceFilter}
                    onChange={(event) => setAttendanceFilter(event.target.value)}
                    style={styles.filterSelect}
                    disabled={loading || filterLoading}
                  >
                    {ATTENDANCE_FILTERS.map((filterOption) => (
                      <option key={filterOption.value} value={filterOption.value}>
                        {filterOption.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}><input type="checkbox" /></th>
                      <th style={styles.th}>Full Name & Email</th>
                      <th style={styles.th}>Department</th>
                      <th style={styles.th}>Attendance Date</th>
                      <th style={styles.th}>Method</th>
                      <th style={styles.th}>Location</th>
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
                      <td style={styles.td}>{employee.attendance_method || 'N/A'}</td>
                      <td style={styles.td}>
                        {employee.latitude && employee.longitude ? (
                          <a
                            href={`https://www.google.com/maps?q=${employee.latitude},${employee.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#8b5cf6', textDecoration: 'underline', fontWeight: '500' }}
                          >
                            📍 {Number(employee.latitude).toFixed(4)}, {Number(employee.longitude).toFixed(4)}
                          </a>
                        ) : (
                          'N/A'
                        )}
                      </td>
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
                  {!filteredEmployees.length && (
                    <tr>
                      <td style={styles.td} colSpan="8">
                        {filterLoading ? 'Loading attendance records...' : `No attendance records found for ${selectedAttendanceFilter.label.toLowerCase()}.`}
                      </td>
                    </tr>
                  )}
                </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={styles.rightColumn}>
            {/* Employees on Leave */}
            <div style={styles.leaveCard}>
              <div style={styles.leaveHeader}>
                <h3 style={styles.leaveTitle}>Employees on Leave ({employeesOnLeave.length})</h3>
                <button style={styles.seeAllBtn} onClick={() => handleSeeAll('leave')}>See all</button>
              </div>
              <div style={styles.leaveList}>
                {employeesOnLeave.slice(0, 3).map((emp) => {
                  const startDate = formatDisplayDate(emp.startDate);
                  const endDate = formatDisplayDate(emp.endDate);
                  const dateRange = startDate === endDate ? startDate : `${startDate} - ${endDate}`;
                  return (
                    <div key={emp.id} style={styles.leaveItem}>
                      <div style={styles.leaveAvatar(getAvatarColor(emp.name))}>
                        {emp.avatar}
                      </div>
                      <div style={styles.leaveInfo}>
                        <p style={styles.leaveName}>{emp.name}</p>
                        <p style={styles.leaveType}>{dateRange} • {emp.leaveType}</p>
                      </div>
                      <div style={styles.leaveDays}>
                        <span>•</span> On Leave
                      </div>
                    </div>
                  );
                })}
                {!employeesOnLeave.length && <p style={{ color: '#6b7280', margin: 0 }}>No employees on leave today</p>}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {modalType === 'leave' ? 'Employees on Leave' : "Today's Absent Employees"}
              </h3>
              <button style={styles.modalCloseBtn} onClick={closeModal}>×</button>
            </div>
            <div style={styles.modalContent}>
              {modalLoading && <p style={{ textAlign: 'center', color: '#6b7280' }}>Loading...</p>}
              {modalError && <p style={{ textAlign: 'center', color: '#ef4444' }}>{modalError}</p>}
              {!modalLoading && !modalError && (
                <div style={styles.modalList}>
                  {modalData.length > 0 ? (
                    modalData.map((item, index) => (
                      <div key={item.id || index} style={styles.modalItem}>
                        <div style={styles.modalAvatar(getAvatarColor(item.name))}>
                          {item.avatar}
                        </div>
                        <div style={styles.modalInfo}>
                          <p style={styles.modalName}>{item.name}</p>
                          <p style={styles.modalMeta}>
                            {item.email} • {item.department}
                          </p>
                          {modalType === 'leave' && item.startDate && (
                            <p style={styles.modalMeta}>
                              {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                              {' '}• {item.leaveType}
                            </p>
                          )}
                          {modalType === 'absent' && item.designation && (
                            <p style={styles.modalMeta}>
                              {item.designation} • {item.phone}
                            </p>
                          )}
                        </div>
                        <span style={styles.modalBadge(modalType === 'leave' ? '#f59e0b' : '#ef4444')}>
                          {modalType === 'leave' ? 'On Leave' : 'Absent'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div style={styles.modalEmpty}>
                      <p>No {modalType === 'leave' ? 'employees on leave' : 'absent employees'} found</p>
                    </div>
                  )}
                </div>
              )}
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

export default EmpAttendence;

