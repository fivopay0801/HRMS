import { api } from '../lib/http';

const toQueryParams = (params: any = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  return searchParams.toString();
};

const get = async (url: string, params: any = undefined) => {
  const query = toQueryParams(params);
  const finalUrl = query ? `${url}?${query}` : url;
  const response = await api.get(finalUrl);
  return response.data;
};

const post = async (url: string, payload: any) => {
  const response = await api.post(url, payload);
  return response.data;
};

const put = async (url: string, payload: any) => {
  const response = await api.put(url, payload);
  return response.data;
};

const patch = async (url: string, payload: any) => {
  const response = await api.patch(url, payload);
  return response.data;
};

const remove = async (url: string) => {
  const response = await api.delete(url);
  return response.data;
};

const sanitizeEmployeePayload = (payload: any = {}) => {
  const firstName = String(payload?.firstName || '').trim();
  const lastName = String(payload?.lastName || '').trim();
  const email = String(payload?.email || '').trim();
  const role = String(payload?.role || '').trim();
  const department = String(payload?.department || '').trim();
  const designation = String(payload?.designation || '').trim();
  const joinDate = payload?.joinDate || payload?.dateOfJoining || payload?.createdAt || '';
  const mobile = String(payload?.mobile || payload?.phone || '').trim();
  const status = String(payload?.status || '').trim();
  const avatar = String(payload?.avatar || '').trim();
  const fullName = String(payload?.name || `${firstName} ${lastName}`.trim()).trim();

  const normalizedPayload = {
    ...payload,
    ...(fullName ? { name: fullName } : {}),
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
    ...(email ? { email } : {}),
    ...(role ? { role } : {}),
    ...(department ? { department } : {}),
    ...(designation ? { designation } : {}),
    ...(joinDate ? { joinDate } : {}),
    ...(mobile ? { mobile, phone: mobile } : {}),
    ...(status ? { status } : {}),
    ...(avatar ? { avatar } : {}),
  };

  return Object.fromEntries(
    Object.entries(normalizedPayload).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
};

export const restService = {
  auth: {
    register(payload: any) {
      return post('/api/auth/register', payload);
    },
    login(payload: any) {
      return post('/api/auth/login', payload);
    },
    async me() {
      const response = await get('/api/auth/me');
      return response?.user || response;
    },
    forgotPassword(payload: any) {
      return post('/api/auth/forgot-password', payload);
    },
    resetPassword(payload: any) {
      return post('/api/auth/reset-password', payload);
    },
  },
  dashboard: {
    stats() {
      return get('/api/dashboard/stats');
    },
    notices() {
      return get('/api/dashboard/notices');
    },
    createNotice(payload: any) {
      return post('/api/dashboard/notices', payload);
    },
    upcomingHolidays() {
      return get('/api/dashboard/upcoming-holidays');
    },
  },
  employees: {
    list(params: any) {
      return get('/api/employees', params);
    },
    listResigned() {
      return get('/api/employees/resigned');
    },
    detail(id: any) {
      return get(`/api/employees/${id}`);
    },
    create(payload: any) {
      return post('/api/employees', sanitizeEmployeePayload(payload));
    },
    update(id: any, payload: any) {
      return put(`/api/employees/${id}`, sanitizeEmployeePayload(payload));
    },
    archive(id: any) {
      return remove(`/api/employees/${id}`);
    },
    downloadExitLetter(id: any) {
      return get(`/api/employees/${id}/exit-letter`, { responseType: 'blob' });
    },
  },
  applicants: {
    list(params: any = {}) {
      return get('/api/applicants', params);
    },
    detail(id: any) {
      return get(`/api/applicants/${id}`);
    },
    create(payload: any) {
      return post('/api/applicants', payload);
    },
    updateStatus(id: any, payload: any) {
      return patch(`/api/applicants/${id}/status`, payload);
    },
    scheduleInterview(id: any, payload: any) {
      return post(`/api/applicants/${id}/schedule-interview`, payload);
    },
    addNotes(id: any, payload: any) {
      return post(`/api/applicants/${id}/notes`, payload);
    },
  },
  attendance: {
    today() {
      return get('/api/attendance/today');
    },
    history(empId: any) {
      return get(`/api/attendance/user/${empId}`);
    },
    checkIn(payload: any = {}) {
      return post('/api/attendance/mark', payload);
    },
    checkOut(payload: any = {}) {
      return post('/api/attendance/mark', payload);
    },
    update(id: any, payload: any) {
      return put(`/api/attendance/${id}`, payload);
    },
    me() {
      return get('/api/attendance/me');
    },
    performanceSummary(limit = 3) {
      return get(`/api/attendance/performance-summary?limit=${limit}`);
    },
    monthlyStats(year = new Date().getFullYear()) {
      return get(`/api/attendance/monthly-stats?year=${year}`);
    },
  },
  leaves: {
    apply(payload: any) {
      return post('/api/leaves', payload);
    },
    myLeaves() {
      return get('/api/leaves/my-leaves');
    },
    list(params: any) {
      return get('/api/leaves', params);
    },
    balance(empId: any) {
      return get(`/api/leaves/balance/${empId}`);
    },
    updateStatus(id: any, payload: any) {
      return patch(`/api/leaves/${id}/status`, payload);
    },
  },
  calendar: {
    events() {
      return get('/api/calendar/events');
    },
    createEvent(payload: any) {
      return post('/api/calendar/events', payload);
    },
    updateEvent(id: any, payload: any) {
      return put(`/api/calendar/events/${id}`, payload);
    },
    deleteEvent(id: any) {
      return remove(`/api/calendar/events/${id}`);
    },
  },
  payroll: {
    salary(empId: any) {
      return get(`/api/payroll/salary/${empId}`);
    },
    slips() {
      return get('/api/payroll/slips');
    },
    generate(payload: any = {}) {
      return post('/api/payroll/generate', payload);
    },
  },
  tax: {
    structure() {
      return get('/api/tax/structure');
    },
  },
  chat: {
    users() {
      return get('/api/chat/users');
    },
    messages(recipientId: any) {
      return get(`/api/chat/messages/${recipientId}`);
    },
    sendMessage(payload: any) {
      return post('/api/chat/messages', payload);
    },
  },
  settings: {
    profile() {
      return get('/api/settings/profile');
    },
    updateProfile(payload: any) {
      return put('/api/settings/profile', payload);
    },
    updatePassword(payload: any) {
      return put('/api/settings/password', payload);
    },
  },
  support: {
    createTicket(payload: any) {
      return post('/api/support/ticket', payload);
    },
    tickets() {
      return get('/api/support/tickets');
    },
  },
};
