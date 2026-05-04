/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const Calender = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('Week');
  const [timeFormat, setTimeFormat] = useState('24h');
  const [showModal, setShowModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = authStorage.getUser();

  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'meeting',
    startTime: '09:00',
    endTime: '10:00',
    date: '',
  });
  const [editingEvent, setEditingEvent] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [canChangeDate, setCanChangeDate] = useState(false);

  const eventColors = {
    meeting: { bg: '#dbeafe', text: '#1e40af' },
    task: { bg: '#fef3c7', text: '#92400e' },
    reminder: { bg: '#f3e8ff', text: '#7c3aed' },
    event: { bg: '#dcfce7', text: '#166534' },
  };

  const parseDateValue = (value) => {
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

  const buildEventDateTime = (dateValue, timeValue) => {
    const [year, month, day] = String(dateValue || '').split('-').map(Number);
    const [hours, minutes] = String(timeValue || '00:00').split(':').map(Number);

    if (!year || !month || !day) return null;

    return new Date(
      year,
      month - 1,
      day,
      Number.isNaN(hours) ? 0 : hours,
      Number.isNaN(minutes) ? 0 : minutes,
      0,
      0
    );
  };

  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatHourLabel = (hour) => {
    const normalizedHour = hour % 24;
    if (timeFormat === '24h') {
      return `${String(normalizedHour).padStart(2, '0')}:00`;
    }
    const suffix = normalizedHour >= 12 ? 'PM' : 'AM';
    const displayHour = normalizedHour % 12 || 12;
    return `${displayHour}:00 ${suffix}`;
  };

  const getTimeValue = (hour) => `${String(hour).padStart(2, '0')}:00`;

  const getEndTimeValue = (hour) => (hour >= 23 ? '23:59' : getTimeValue(hour + 1));

  const timeSlots = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: formatHourLabel(hour),
  }));

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.calendar.events();
      const normalized = Array.isArray(response)
        ? response.map((event) => {
            const eventDate = parseDateValue(event.eventDate) || new Date();
            const eventEndDate = parseDateValue(event.endDate || event.endTime) || eventDate;
            const hour = eventDate.getHours();
            const durationHours = Math.max(
              1,
              Math.ceil((eventEndDate.getTime() - eventDate.getTime()) / (1000 * 60 * 60))
            );
            const eventType =
              (event.type && eventColors[event.type] && event.type) ||
              (event.description && eventColors[event.description] && event.description) ||
              'meeting';
            return {
              ...event,
              id: event.id,
              date: formatLocalDate(eventDate),
              startHour: hour,
              duration: durationHours,
              endDate: event.endDate || event.endTime || null,
              type: eventType,
              color: eventColors[eventType].bg,
              textColor: eventColors[eventType].text,
            };
          })
        : [];
      setEvents(normalized);
    } catch (_requestError) {
      setError('Unable to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Get week dates based on current date
  const getWeekDates = (date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);
    
    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push({
        day: dayNames[i],
        date: d.getDate().toString().padStart(2, '0'),
        fullDate: formatLocalDate(d),
        dateObj: d,
      });
    }
    return days;
  };

  // Get month dates
  const getMonthDates = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    
    const days = [];
    
    // Previous month days
    for (let i = startDay - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push({
        date: d.getDate(),
        fullDate: formatLocalDate(d),
        isCurrentMonth: false,
        dateObj: d,
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      days.push({
        date: i,
        fullDate: formatLocalDate(d),
        isCurrentMonth: true,
        dateObj: d,
      });
    }
    
    // Next month days to complete the grid
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: i,
        fullDate: formatLocalDate(d),
        isCurrentMonth: false,
        dateObj: d,
      });
    }
    
    return days;
  };

  const weekDates = getWeekDates(currentDate);
  const monthDates = getMonthDates(currentDate);

  const handleCellClick = (dateInfo, hour = 9) => {
    const fullDate = dateInfo.fullDate || dateInfo;
    setSelectedCell({ 
      fullDate: fullDate, 
      hour,
      displayDate: typeof dateInfo === 'object' ? dateInfo : null
    });
    setNewEvent({
      title: '',
      type: 'meeting',
      startTime: getTimeValue(hour),
      endTime: getEndTimeValue(hour),
      date: fullDate,
    });
    setIsEditMode(false);
    setEditingEvent(null);
    setCanChangeDate(false); // Date is pre-selected from cell click
    setShowModal(true);
  };

  const handleAddEventButton = () => {
    const todayStr = formatLocalDate(currentDate);
    setSelectedCell({ fullDate: todayStr, hour: 9 });
    setNewEvent({
      title: '',
      type: 'meeting',
      startTime: getTimeValue(9),
      endTime: getEndTimeValue(9),
      date: todayStr,
    });
    setIsEditMode(false);
    setEditingEvent(null);
    setCanChangeDate(true); // Allow date change when using Add Event button
    setShowModal(true);
  };

  const handleEditEvent = (event, e) => {
    e.stopPropagation();
    setEditingEvent(event);
    setSelectedCell({ fullDate: event.date, hour: event.startHour });
    
    // Determine event type from color
    let eventType = 'meeting';
    if (event.color === '#fef3c7') eventType = 'task';
    else if (event.color === '#f3e8ff') eventType = 'reminder';
    else if (event.color === '#dcfce7') eventType = 'event';
    
    setNewEvent({
      title: event.title,
      type: eventType,
      startTime: getTimeValue(event.startHour),
      endTime: getEndTimeValue(event.startHour + event.duration - 1),
      date: event.date,
    });
    setIsEditMode(true);
    setCanChangeDate(true); // Allow date change when editing
    setShowModal(true);
  };

  const handleAddEvent = async () => {
    if (!newEvent.title.trim()) return;

    try {
      setError('');
      const eventDate = buildEventDateTime(newEvent.date, newEvent.startTime);
      const eventEndDate = buildEventDateTime(newEvent.date, newEvent.endTime);
      if (!eventDate) {
        setError('Invalid event date or time');
        return;
      }
      if (!eventEndDate || eventEndDate <= eventDate) {
        setError('End time must be after start time');
        return;
      }
      const payload = {
        title: newEvent.title,
        description: newEvent.type,
        type: newEvent.type,
        eventDate: eventDate.toISOString(),
        endDate: eventEndDate.toISOString(),
      };
      if (isEditMode && editingEvent) {
        await restService.calendar.updateEvent(editingEvent.id, payload);
      } else {
        await restService.calendar.createEvent(payload);
      }
      await loadEvents();
      setShowModal(false);
      setIsEditMode(false);
      setEditingEvent(null);
      setNewEvent({ title: '', type: 'meeting', startTime: getTimeValue(9), endTime: getEndTimeValue(9), date: '' });
    } catch (_requestError) {
      setError('Unable to save event');
    }
  };

  const handleDeleteEvent = async (eventId, e) => {
    e.stopPropagation();
    try {
      setError('');
      await restService.calendar.deleteEvent(eventId);
      await loadEvents();
    } catch (_requestError) {
      setError('Unable to delete event');
    }
  };

  const getEventsForCell = (fullDate, hour) => {
    return events.filter(e => e.date === fullDate && e.startHour === hour);
  };

  const getEventsForDate = (fullDate) => {
    return events.filter(e => e.date === fullDate);
  };

  const navigate = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'Day') {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === 'Week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatHeader = () => {
    if (viewMode === 'Day') {
      return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    } else if (viewMode === 'Week') {
      const start = weekDates[0].dateObj;
      const end = weekDates[6].dateObj;
      if (start.getMonth() === end.getMonth()) {
        return `${start.toLocaleDateString('en-US', { month: 'long' })} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`;
      }
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const formatSelectedDate = () => {
    const dateStr = newEvent.date || (selectedCell ? selectedCell.fullDate : '');
    if (!dateStr) return '';
    const date = parseDateValue(dateStr);
    if (!date) return '';
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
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
      gap: '0.5rem',
      flexWrap: 'wrap',
    },
    iconButton: {
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
    },
    addEventBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: '#8b5cf6',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#ffffff',
      whiteSpace: 'nowrap',
    },
    calendarHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
      flexWrap: 'wrap',
      gap: '1rem',
    },
    monthNav: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      flexWrap: 'wrap',
      minWidth: 0,
    },
    monthTitle: {
      fontSize: '1.125rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
      minWidth: '160px',
    },
    todayBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.4rem 0.75rem',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      fontSize: '0.8rem',
      color: '#1f2937',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
    },
    navBtn: {
      width: '28px',
      height: '28px',
      borderRadius: '6px',
      border: '1px solid #e5e7eb',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.875rem',
      color: '#6b7280',
    },
    viewControls: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      flexWrap: 'wrap',
    },
    viewModeGroup: {
      display: 'flex',
      background: '#f3f4f6',
      borderRadius: '8px',
      padding: '0.2rem',
    },
    timeFormatGroup: {
      display: 'flex',
      background: '#f3f4f6',
      borderRadius: '8px',
      padding: '0.2rem',
    },
    viewModeBtn: (isActive) => ({
      padding: '0.4rem 0.75rem',
      background: isActive ? '#ffffff' : 'transparent',
      border: 'none',
      borderRadius: '6px',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: isActive ? '#1f2937' : '#6b7280',
      cursor: 'pointer',
      boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
    }),
    timeFormatBtn: (isActive) => ({
      padding: '0.4rem 0.7rem',
      background: isActive ? '#ffffff' : 'transparent',
      border: 'none',
      borderRadius: '6px',
      fontSize: '0.8rem',
      fontWeight: '600',
      color: isActive ? '#1f2937' : '#6b7280',
      cursor: 'pointer',
      boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
      whiteSpace: 'nowrap',
    }),
    calendarGrid: {
      background: '#ffffff',
      borderRadius: '18px',
      border: '1px solid #dbe3f0',
      overflow: 'auto',
      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.06)',
      width: '100%',
    },
    // Week View Styles
    weekGridHeader: {
      display: 'grid',
      gridTemplateColumns: '72px repeat(7, minmax(120px, 1fr))',
      borderBottom: '1px solid #dbe3f0',
      minWidth: '912px',
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: '#ffffff',
    },
    timezoneCell: {
      padding: '0.95rem 0.75rem',
      fontSize: '0.72rem',
      color: '#475569',
      borderRight: '1px solid #e2e8f0',
      background: '#f8fafc',
      fontWeight: '600',
      position: 'sticky',
      left: 0,
      zIndex: 3,
    },
    dayHeader: {
      padding: '0.85rem 0.5rem',
      textAlign: 'center',
      borderRight: '1px solid #e2e8f0',
      background: '#ffffff',
    },
    dayName: {
      fontSize: '0.7rem',
      color: '#9ca3af',
      fontWeight: '400',
    },
    dayDate: {
      fontSize: '0.9rem',
      fontWeight: '600',
      color: '#1f2937',
    },
    weekGridBody: {
      display: 'grid',
      gridTemplateColumns: '72px repeat(7, minmax(120px, 1fr))',
      minWidth: '912px',
    },
    timeCell: {
      padding: '0.6rem 0.45rem',
      fontSize: '0.72rem',
      color: '#64748b',
      borderRight: '1px solid #e2e8f0',
      borderBottom: '1px solid #eef2f7',
      minHeight: '72px',
      background: '#f8fafc',
      position: 'sticky',
      left: 0,
      zIndex: 1,
      fontWeight: '600',
    },
    dayCell: {
      borderRight: '1px solid #e2e8f0',
      borderBottom: '1px solid #eef2f7',
      minHeight: '72px',
      position: 'relative',
      background: '#ffffff',
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      padding: '4px',
      overflow: 'visible',
      minWidth: 0,
    },
    // Day View Styles
    dayGridHeader: {
      display: 'grid',
      gridTemplateColumns: '72px 1fr',
      borderBottom: '1px solid #dbe3f0',
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: '#ffffff',
    },
    dayGridBody: {
      display: 'grid',
      gridTemplateColumns: '72px 1fr',
    },
    daySingleCell: {
      borderBottom: '1px solid #eef2f7',
      minHeight: '72px',
      position: 'relative',
      background: '#ffffff',
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      padding: '4px',
      overflow: 'visible',
    },
    // Month View Styles
    monthGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
    },
    monthDayHeader: {
      padding: '0.75rem',
      textAlign: 'center',
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#6b7280',
      borderBottom: '1px solid #e5e7eb',
      background: '#fafafa',
    },
    monthDayCell: (isCurrentMonth) => ({
      minHeight: '100px',
      padding: '0.4rem',
      borderRight: '1px solid #f3f4f6',
      borderBottom: '1px solid #f3f4f6',
      background: isCurrentMonth ? '#ffffff' : '#fafafa',
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      overflow: 'hidden',
    }),
    monthDayNumber: (isCurrentMonth, isToday) => ({
      fontSize: '0.8rem',
      fontWeight: isToday ? '700' : '500',
      color: isToday ? '#8b5cf6' : isCurrentMonth ? '#1f2937' : '#9ca3af',
      marginBottom: '0.25rem',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '50%',
      background: isToday ? '#ede9fe' : 'transparent',
    }),
    monthEventBadge: (color, textColor) => ({
      fontSize: '0.6rem',
      padding: '0.2rem 0.35rem',
      paddingRight: '2.5rem',
      borderRadius: '4px',
      background: color,
      marginBottom: '2px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      position: 'relative',
      borderLeft: `2px solid ${textColor}`,
    }),
    monthEventActions: {
      position: 'absolute',
      top: '50%',
      right: '2px',
      transform: 'translateY(-50%)',
      display: 'flex',
      gap: '2px',
    },
    monthEventBtn: {
      background: 'rgba(255,255,255,0.9)',
      border: 'none',
      cursor: 'pointer',
      fontSize: '0.6rem',
      width: '14px',
      height: '14px',
      borderRadius: '3px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Event Card
    eventCard: (color, textColor) => ({
      position: 'relative',
      padding: '0.3rem 0.4rem',
      paddingRight: '3rem',
      background: color,
      borderRadius: '4px',
      fontSize: '0.65rem',
      color: textColor,
      overflow: 'hidden',
      cursor: 'pointer',
      marginBottom: '2px',
      borderLeft: `3px solid ${textColor}`,
    }),
    eventTitle: {
      fontWeight: '600',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    eventTime: {
      fontSize: '0.55rem',
      opacity: 0.8,
    },
    eventDelete: {
      position: 'absolute',
      top: '1px',
      right: '2px',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '0.7rem',
      opacity: 0.6,
      padding: '2px',
      lineHeight: 1,
    },
    eventActions: {
      position: 'absolute',
      top: '50%',
      right: '4px',
      transform: 'translateY(-50%)',
      display: 'flex',
      gap: '3px',
    },
    eventBtn: {
      background: 'rgba(255,255,255,0.95)',
      border: '1px solid rgba(0,0,0,0.15)',
      cursor: 'pointer',
      fontSize: '11px',
      fontWeight: '600',
      width: '20px',
      height: '20px',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease',
      lineHeight: 1,
    },
    eventBtnEdit: {
      background: '#dbeafe',
      color: '#1e40af',
      border: '1px solid #93c5fd',
    },
    eventBtnDelete: {
      background: '#fee2e2',
      color: '#dc2626',
      border: '1px solid #fca5a5',
    },
    addCellIcon: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: '#8b5cf6',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.875rem',
      opacity: 0,
      transition: 'opacity 0.2s ease',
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
      padding: '1rem',
    },
    modal: {
      background: '#ffffff',
      borderRadius: '16px',
      padding: '1.5rem',
      width: '100%',
      maxWidth: '400px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    modalTitle: {
      fontSize: '1.125rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0,
    },
    closeBtn: {
      width: '28px',
      height: '28px',
      borderRadius: '6px',
      border: 'none',
      background: '#f3f4f6',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      color: '#6b7280',
    },
    formGroup: {
      marginBottom: '0.875rem',
    },
    label: {
      display: 'block',
      fontSize: '0.8rem',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '0.35rem',
    },
    input: {
      width: '100%',
      padding: '0.6rem 0.875rem',
      fontSize: '0.875rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.2s ease',
      boxSizing: 'border-box',
      color: '#1f2937',
      background: '#ffffff',
    },
    select: {
      width: '100%',
      padding: '0.6rem 0.875rem',
      fontSize: '0.875rem',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      outline: 'none',
      background: '#ffffff',
      cursor: 'pointer',
      boxSizing: 'border-box',
      color: '#1f2937',
      WebkitAppearance: 'none',
      MozAppearance: 'none',
      appearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'right 0.75rem center',
      paddingRight: '2rem',
    },
    timeRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '0.75rem',
    },
    typeOptions: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '0.35rem',
    },
    typeOption: (isSelected, color) => ({
      padding: '0.4rem',
      borderRadius: '6px',
      border: isSelected ? `2px solid ${color}` : '1px solid #e5e7eb',
      background: isSelected ? `${color}20` : '#ffffff',
      cursor: 'pointer',
      textAlign: 'center',
      fontSize: '0.7rem',
      fontWeight: '500',
      color: isSelected ? color : '#6b7280',
      transition: 'all 0.2s ease',
    }),
    modalActions: {
      display: 'flex',
      gap: '0.75rem',
      marginTop: '1.25rem',
    },
    cancelBtn: {
      flex: 1,
      padding: '0.6rem 1rem',
      background: '#f3f4f6',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#6b7280',
      cursor: 'pointer',
    },
    saveBtn: {
      flex: 1,
      padding: '0.6rem 1rem',
      background: '#8b5cf6',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#ffffff',
      cursor: 'pointer',
    },
    selectedDate: {
      padding: '0.6rem 0.875rem',
      background: '#f3f4f6',
      borderRadius: '8px',
      fontSize: '0.8rem',
      color: '#374151',
      marginBottom: '0.875rem',
    },
  };

  const isToday = (dateStr) => {
    const today = formatLocalDate(new Date());
    return dateStr === today;
  };

  // Render Week View
  const renderWeekView = () => (
    <div style={styles.calendarGrid}>
      <div style={styles.weekGridHeader}>
        <div style={styles.timezoneCell}>{timeFormat === '24h' ? '24h' : '12h'}</div>
        {weekDates.map((d, i) => (
          <div key={i} style={styles.dayHeader}>
            <div style={styles.dayName}>{d.day}</div>
            <div style={{ ...styles.dayDate, color: isToday(d.fullDate) ? '#8b5cf6' : '#1f2937' }}>{d.date}</div>
          </div>
        ))}
      </div>
      {timeSlots.map((slot) => (
        <div key={slot.hour} style={styles.weekGridBody}>
          <div style={styles.timeCell}>{slot.label}</div>
          {weekDates.map((dateInfo, dayIndex) => {
            const cellEvents = getEventsForCell(dateInfo.fullDate, slot.hour);
            return (
              <div
                key={dayIndex}
                style={styles.dayCell}
                className="day-cell"
                onClick={() => handleCellClick(dateInfo, slot.hour)}
              >
{cellEvents.map((event) => (
                      <div
                        key={event.id}
                        style={styles.eventCard(event.color, event.textColor)}
                        onClick={(e) => handleEditEvent(event, e)}
                        title="Click to edit"
                      >
                        <div style={styles.eventTitle}>{event.title}</div>
                        <div style={styles.eventTime}>{formatHourLabel(event.startHour)}</div>
                        <div style={styles.eventActions}>
                          <button style={{...styles.eventBtn, ...styles.eventBtnEdit}} onClick={(e) => handleEditEvent(event, e)} title="Edit">
                            ✏
                          </button>
                          <button style={{...styles.eventBtn, ...styles.eventBtnDelete}} onClick={(e) => handleDeleteEvent(event.id, e)} title="Delete">
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                {cellEvents.length === 0 && <div className="add-icon" style={styles.addCellIcon}>+</div>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );

  // Render Day View
  const renderDayView = () => {
    const todayStr = formatLocalDate(currentDate);
    return (
      <div style={styles.calendarGrid}>
        <div style={styles.dayGridHeader}>
          <div style={styles.timezoneCell}>{timeFormat === '24h' ? '24h' : '12h'}</div>
          <div style={{ ...styles.dayHeader, padding: '1rem' }}>
            <div style={styles.dayName}>{currentDate.toLocaleDateString('en-US', { weekday: 'long' })}</div>
            <div style={styles.dayDate}>{currentDate.getDate()}</div>
          </div>
        </div>
        {timeSlots.map((slot) => {
          const cellEvents = getEventsForCell(todayStr, slot.hour);
          return (
            <div key={slot.hour} style={styles.dayGridBody}>
              <div style={styles.timeCell}>{slot.label}</div>
              <div
                style={styles.daySingleCell}
                className="day-cell"
                onClick={() => handleCellClick(todayStr, slot.hour)}
              >
                {cellEvents.map((event) => (
                  <div
                    key={event.id}
                    style={styles.eventCard(event.color, event.textColor)}
                    onClick={(e) => handleEditEvent(event, e)}
                    title="Click to edit"
                  >
                    <div style={styles.eventTitle}>{event.title}</div>
                    <div style={styles.eventTime}>{`${formatHourLabel(event.startHour)} - ${formatHourLabel((event.startHour + event.duration) % 24)}`}</div>
                    <div style={styles.eventActions}>
                      <button style={{...styles.eventBtn, ...styles.eventBtnEdit}} onClick={(e) => handleEditEvent(event, e)} title="Edit">
                        ✏
                      </button>
                      <button style={{...styles.eventBtn, ...styles.eventBtnDelete}} onClick={(e) => handleDeleteEvent(event.id, e)} title="Delete">
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
                {cellEvents.length === 0 && <div className="add-icon" style={styles.addCellIcon}>+</div>}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render Month View
  const renderMonthView = () => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div style={styles.calendarGrid}>
        <div style={styles.monthGrid}>
          {dayNames.map((day) => (
            <div key={day} style={styles.monthDayHeader}>{day}</div>
          ))}
        </div>
        <div style={styles.monthGrid}>
          {monthDates.map((dateInfo, index) => {
            const dayEvents = getEventsForDate(dateInfo.fullDate);
            return (
              <div
                key={index}
                style={styles.monthDayCell(dateInfo.isCurrentMonth)}
                className="month-cell"
                onClick={() => handleCellClick(dateInfo)}
              >
                <div style={styles.monthDayNumber(dateInfo.isCurrentMonth, isToday(dateInfo.fullDate))}>
                  {dateInfo.date}
                </div>
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    style={{ ...styles.monthEventBadge(event.color, event.textColor), cursor: 'pointer' }}
                    onClick={(e) => handleEditEvent(event, e)}
                    title="Click to edit"
                  >
                    <span style={{ color: event.textColor, fontWeight: '500' }}>{event.title}</span>
                    <div style={styles.monthEventActions}>
                      <button 
                        style={{...styles.monthEventBtn, background: '#dbeafe', color: '#1e40af'}} 
                        onClick={(e) => handleEditEvent(event, e)} 
                        title="Edit"
                      >✎</button>
                      <button 
                        style={{...styles.monthEventBtn, background: '#fee2e2', color: '#dc2626'}} 
                        onClick={(e) => handleDeleteEvent(event.id, e)} 
                        title="Delete"
                      >×</button>
                    </div>
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div style={{ fontSize: '0.55rem', color: '#8b5cf6', fontWeight: '500', cursor: 'pointer' }}>+{dayEvents.length - 3} more</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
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
              <span style={styles.breadcrumbActive}>Calendar</span>
            </p>
          </div>
          <div style={styles.headerActions}>
            <button style={styles.iconButton}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
            <button style={styles.addEventBtn} onClick={handleAddEventButton}>
              + Add Event
            </button>
          </div>
        </div>
        {loading && <p>Loading events...</p>}
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        {/* Calendar Header */}
        <div style={styles.calendarHeader}>
          <div style={styles.monthNav}>
            <h2 style={styles.monthTitle}>{formatHeader()}</h2>
            <button style={styles.todayBtn} onClick={goToToday}>Today</button>
            <button style={styles.navBtn} onClick={() => navigate(-1)}>‹</button>
            <button style={styles.navBtn} onClick={() => navigate(1)}>›</button>
          </div>
          <div style={styles.viewControls}>
            <div style={styles.timeFormatGroup}>
              <button style={styles.timeFormatBtn(timeFormat === '12h')} onClick={() => setTimeFormat('12h')}>
                12h
              </button>
              <button style={styles.timeFormatBtn(timeFormat === '24h')} onClick={() => setTimeFormat('24h')}>
                24h
              </button>
            </div>
            <div style={styles.viewModeGroup}>
              <button style={styles.viewModeBtn(viewMode === 'Day')} onClick={() => setViewMode('Day')}>Day</button>
              <button style={styles.viewModeBtn(viewMode === 'Week')} onClick={() => setViewMode('Week')}>Week</button>
              <button style={styles.viewModeBtn(viewMode === 'Month')} onClick={() => setViewMode('Month')}>Month</button>
            </div>
          </div>
        </div>

        {/* Calendar Views */}
        {viewMode === 'Day' && renderDayView()}
        {viewMode === 'Week' && renderWeekView()}
        {viewMode === 'Month' && renderMonthView()}

        {/* Add Event Modal */}
        {showModal && (
          <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>{isEditMode ? 'Edit Event' : 'Add New Event'}</h3>
                <button style={styles.closeBtn} onClick={() => setShowModal(false)}>×</button>
              </div>

              {canChangeDate ? (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Date</label>
                  <input
                    type="date"
                    style={styles.input}
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
              ) : (
                <div style={styles.selectedDate}>
                  <strong>Date:</strong> {formatSelectedDate()}
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>Event Title</label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="Enter event title..."
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  autoFocus
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Event Type</label>
                <div style={styles.typeOptions}>
                  {Object.entries(eventColors).map(([type, colors]) => (
                    <div
                      key={type}
                      style={styles.typeOption(newEvent.type === type, colors.text)}
                      onClick={() => setNewEvent({ ...newEvent, type })}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.timeRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Start Time</label>
                  <select
                    style={styles.select}
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot.hour} value={getTimeValue(slot.hour)}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>End Time</label>
                  <select
                    style={styles.select}
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                  >
                    {timeSlots.map((slot) => (
                      <option key={`${slot.hour}-end`} value={getEndTimeValue(slot.hour)}>
                        {slot.hour === 23 ? (timeFormat === '24h' ? '23:59' : '11:59 PM') : formatHourLabel(slot.hour + 1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={styles.modalActions}>
                <button style={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button style={styles.saveBtn} onClick={handleAddEvent}>{isEditMode ? 'Save Changes' : 'Add Event'}</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>
        {`
          .day-cell:hover, .month-cell:hover {
            background: #f9fafb !important;
          }
          .day-cell:hover .add-icon {
            opacity: 1 !important;
          }
          button:hover {
            opacity: 0.9;
            transform: scale(1.05);
          }
          input:focus, select:focus {
            border-color: #8b5cf6 !important;
          }
          select option {
            color: #1f2937;
            background: #ffffff;
            padding: 0.5rem;
          }
          .day-cell::-webkit-scrollbar {
            width: 3px;
          }
          .day-cell::-webkit-scrollbar-thumb {
            background: #d1d5db;
            border-radius: 3px;
          }
        `}
      </style>
    </Layout>
  );
};

export default Calender;
