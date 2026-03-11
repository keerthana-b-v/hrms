import React, { useEffect, useState } from "react";
import "./Attendance.css";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import {
    FaSun, FaCloud, FaMoon, FaBell, FaChevronLeft, FaChevronRight, FaCheckCircle, FaTimesCircle, FaClock, FaCalendarAlt
} from "react-icons/fa";

const API_BASE = "http://localhost:5000";

function AttendancePage() {
    const [user, setUser] = useState({ full_name: "John Doe", job_title: "Employee" });
    const [viewMode, setViewMode] = useState("timeline"); // 'timeline' (Weekly) | 'calendar' (Monthly)

    // Data State
    const [history, setHistory] = useState([]);
    const [todayStatus, setTodayStatus] = useState({
        status: "-",
        check_in: null,
        check_out: null,
        total_hours: null
    });
    const [holidays, setHolidays] = useState([]);

    // View States
    const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek(new Date()));
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const [doj, setDoj] = useState(null); // Date of Joining

    useEffect(() => {
        const u = getUserInfo();
        if (u) {
            setUser({
                full_name: u.full_name || "John Doe",
                job_title: u.job_title || "Employee",
                id: u.id || u.user_id
            });
            fetchProfile(u.id || u.user_id);
        }
        loadToday();
        fetchHolidays();
    }, []);

    const fetchHolidays = async () => {
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE}/api/holidays`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setHolidays(data.holidays || []);
        } catch (e) { console.error(e); }
    };

    // --- HELPERS ---
    function getStartOfWeek(date) {
        const d = new Date(date);
        const day = d.getDay(); // 0 (Sun) to 6 (Sat)
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday start
        return new Date(d.setDate(diff));
    }

    function addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    const getWeekRangeLabel = (startDate) => {
        const end = addDays(startDate, 6);
        const opt = { month: 'short', day: 'numeric' };
        return `${startDate.toLocaleDateString('en-US', opt)} - ${end.toLocaleDateString('en-US', opt)}`;
    };

    const isSameDay = (d1, d2) => {
        return d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();
    };

    // --- API CALLS ---
    const fetchProfile = async (uid) => {
        try {
            // 1. Fetch User Details to get Joining Date
            const token = getToken();
            // Try /users endpoint first as per backend/user.py
            const res = await fetch(`${API_BASE}/users/${uid}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            let startDateStr = null;
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.user.joining_date) {
                    const jDate = new Date(data.user.joining_date);
                    setDoj(jDate);
                    startDateStr = data.user.joining_date;
                } else if (data.success && data.user.created_at) {
                    const cDate = new Date(data.user.created_at);
                    setDoj(cDate);
                    startDateStr = data.user.created_at.split('T')[0];
                }
            }

            // Fallback: Default to 3 months ago if no DOJ or error
            if (!startDateStr) {
                const d = new Date();
                d.setMonth(d.getMonth() - 3);
                startDateStr = d.toISOString().split('T')[0];
            }

            loadHistory(startDateStr);
        } catch (err) {
            console.error("Profile fetch error", err);
            // Fallback
            const d = new Date();
            d.setMonth(d.getMonth() - 3);
            loadHistory(d.toISOString().split('T')[0]);
        }
    };

    const loadHistory = async (startDate) => {
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE}/api/attendance/me/history?start_date=${startDate}&limit=100`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) {
                // Ensure sorted ASC
                setHistory(data.sort((a, b) => new Date(a.date) - new Date(b.date)));
            }
        } catch (e) { console.error(e); }
    }

    const loadToday = async () => {
        try {
            const token = getToken();
            // date=today
            const d = new Date();
            // Adjust for timezone offset to avoid previous day issue
            const offsetDate = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
            const dateStr = offsetDate.toISOString().split('T')[0];

            const res = await fetch(`${API_BASE}/api/attendance/me?date=${dateStr}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setTodayStatus(data);
        } catch (e) { console.error(e); }
    };

    const handlePunch = async (type) => { // type: 'in' or 'out'
        try {
            const token = getToken();
            const d = new Date();
            const offsetDate = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
            const dateStr = offsetDate.toISOString().split('T')[0];

            const endpoint = type === 'in' ? 'check-in' : 'check-out';
            const res = await fetch(`${API_BASE}/api/attendance/me/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ date: dateStr })
            });
            const data = await res.json();
            if (res.ok) {
                loadToday(); // Refresh today's stats
                // Also refresh history to update the calendar/timeline immediately
                // We can just re-call loadHistory with the same start date logic or just optimistically update.
                // For safety, re-fetch.
                const d2 = new Date();
                d2.setMonth(d2.getMonth() - 2);
                loadHistory(d2.toISOString().split('T')[0]);
            } else {
                alert(data.message);
            }
        } catch (err) { console.error(err); }
    };

    const getDayRecord = (dateObj) => {
        return history.find(h => isSameDay(new Date(h.date), dateObj));
    };

    const getHoliday = (dateObj) => {
        return holidays.find(h => isSameDay(new Date(h.date), dateObj));
    };

    // --- RENDERERS ---

    // 1. WEEKLY TIMELINE RENDERER
    const renderWeeklyTimeline = () => {
        const days = [];
        // Generate 7 days from currentWeekStart
        for (let i = 0; i < 7; i++) {
            const d = addDays(currentWeekStart, i);
            days.push(d);
        }

        const thisWeekStart = getStartOfWeek(new Date());
        const isNextDisabled = currentWeekStart.getTime() >= thisWeekStart.getTime();

        // DOJ Restriction for Weekly Timeline
        let isPrevDisabled = false;
        if (doj) {
            const dojWeekStart = getStartOfWeek(doj);
            if (currentWeekStart.getTime() <= dojWeekStart.getTime()) {
                isPrevDisabled = true;
            }
        }

        return (
            <div className="timeline-container">
                <div className="timeline-header">
                    <button
                        className="nav-btn"
                        disabled={isPrevDisabled}
                        onClick={() => setCurrentWeekStart(addDays(currentWeekStart, -7))}
                        style={{ fontSize: '18px', color: '#1e293b' }}
                    >
                        <FaChevronLeft size={16} />
                    </button>
                    <span className="timeline-label">{getWeekRangeLabel(currentWeekStart)}</span>
                    <button
                        className="nav-btn"
                        disabled={isNextDisabled}
                        onClick={() => setCurrentWeekStart(addDays(currentWeekStart, 7))}
                        style={{ fontSize: '18px', color: '#1e293b' }}
                    >
                        <FaChevronRight size={16} />
                    </button>
                </div>

                <div className="timeline-grid">
                    {days.map((dayDate, idx) => {
                        const isToday = isSameDay(dayDate, new Date());
                        const record = getDayRecord(dayDate);
                        const hasRecord = !!record;

                        // Styling logic
                        let statusClass = "neutral";
                        let icon = <FaCloud />;
                        let label = "No Data";

                        if (hasRecord) {
                            const s = (record.status || "").toLowerCase();
                            if (s === 'present') { statusClass = "present"; icon = <FaCheckCircle />; label = "Present"; }
                            else if (s === 'late') { statusClass = "late"; icon = <FaClock />; label = "Late"; }
                            else if (s === 'absent' || s === 'leave') { statusClass = "absent"; icon = <FaTimesCircle />; label = "Absent"; }
                            else { statusClass = "neutral"; icon = <FaCloud />; label = s || "Idle"; }
                        } else {
                            // CHECK FOR HOLIDAY
                            const hol = getHoliday(dayDate);
                            if (hol) {
                                statusClass = "holiday-cell";
                                icon = <FaCalendarAlt />;
                                label = hol.name;
                            } else if (dayDate > new Date()) {
                                statusClass = "future";
                                icon = <FaMoon />;
                                label = "Upcoming";
                            }
                        }

                        return (
                            <div key={idx} className={`timeline-card ${statusClass} ${isToday ? 'today-highlight' : ''}`}>
                                <div className="card-top">
                                    <span className="card-day">{dayDate.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                    <span className="card-date">{dayDate.getDate()}</span>
                                </div>
                                <div className="card-icon">
                                    {icon}
                                </div>
                                <div className="card-bot">
                                    <span className="card-time">
                                        {hasRecord && record.total_hours ? record.total_hours + ' hrs' : label}
                                    </span>
                                    {hasRecord && record.check_in && (
                                        <span className="card-sub">{record.check_in}</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // 2. CALENDAR RENDERER
    const renderCalendar = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        // Days to show: padding for empty cells before 1st day
        // 0=Sun, 1=Mon... we want Mon start.
        let startDay = firstDay.getDay();
        if (startDay === 0) startDay = 7; // Sunday becomes 7 for Mon-Sun week

        // If we want Monday to be first column
        const paddingDays = startDay - 1;

        const daysInMonth = lastDay.getDate();

        const calendarCells = [];
        // Padding
        for (let i = 0; i < paddingDays; i++) {
            calendarCells.push(<div key={`pad-${i}`} className="cal-cell empty"></div>);
        }

        // Days
        for (let d = 1; d <= daysInMonth; d++) {
            const dateObj = new Date(year, month, d);
            const record = getDayRecord(dateObj);

            let cellClass = "cal-cell";
            let statusDot = null;
            let statusText = null;

            const isToday = isSameDay(dateObj, new Date());
            if (isToday) cellClass += " today";

            const hol = getHoliday(dateObj);
            if (hol) cellClass += " holiday-day";

            let tooltip = "";
            if (record) {
                const s = (record.status || "").toLowerCase();
                const isHoliday = !!hol;
                
                // Professional Logic: Only show status on holidays if it's POSITIVE (Worked/Present)
                // Otherwise, the Holiday label is enough.
                const shouldShowStatus = !isHoliday || (s !== 'absent' && s !== 'leave');

                if (shouldShowStatus) {
                    if (s === 'present') { statusDot = <div className="status-dot present" title="Present" />; statusText = <span className="cal-status present">Present</span>; }
                    else if (s === 'late') { statusDot = <div className="status-dot late" title="Late" />; statusText = <span className="cal-status late">Late</span>; }
                    else if (s === 'absent' || s === 'leave') { statusDot = <div className="status-dot absent" title="Absent" />; statusText = <span className="cal-status absent">Absent</span>; }
                }

                tooltip = `Status: ${s}\nIn: ${record.check_in || '--'}\nOut: ${record.check_out || '--'}\nTotal: ${record.total_hours || '--'}`;
            }

            calendarCells.push(
                <div key={d} className={cellClass} title={tooltip}>
                    <span className="cal-date-num">{d}</span>
                    {statusDot}
                    {hol && <div className="cal-holiday-label">{hol.name}</div>}
                    {record && (
                        <div className="cal-info">
                            {statusText}
                            {record.total_hours && <span className="cal-hours">{record.total_hours} hrs</span>}
                            {record.check_in && (
                                <span className="cal-times">
                                    {record.check_in.replace(/\s[ap]m/i, '')} - {record.check_out ? record.check_out.replace(/\s[ap]m/i, '') : '...'}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            );
        }

        // Logic to disable PREV button if current month is <= DOJ Month
        let isPrevDisabled = false;
        if (doj) {
            // Compare YYYY-MM
            const dojStart = new Date(doj.getFullYear(), doj.getMonth(), 1);
            const currentStart = new Date(year, month, 1);
            // If we are AT the DOJ month, we cannot go back.
            if (currentStart <= dojStart) isPrevDisabled = true;
        }

        return (
            <div className="calendar-container">
                <div className="cal-header">
                    <button
                        className="nav-btn"
                        disabled={isPrevDisabled}
                        onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                        style={{ fontSize: '18px', color: '#1e293b' }}
                    >
                        <FaChevronLeft size={16} />
                    </button>
                    <span className="cal-title">{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                    <button 
                        className="nav-btn" 
                        onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                        style={{ fontSize: '18px', color: '#1e293b' }}
                    >
                        <FaChevronRight size={16} />
                    </button>
                </div>
                <div className="cal-grid-header">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
                <div className="cal-grid-body">
                    {calendarCells}
                </div>
            </div>
        );
    };

    const initials = user.full_name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title="Attendance Records" subtitle="Overview of your working hours and history" />

                <main className="attendance-page-wrapper" style={{ marginTop: '24px' }}>
                    {/* 1. TODAY SUMMARY CARD */}
                    <section className="overview-section" style={{ marginBottom: '24px' }}>
                        <div className="today-summary-widget" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                            <h3 style={{ margin: '0 0 20px', fontSize: '1.1rem', fontWeight: 800 }}>Today's Activity</h3>
                            <div className="ts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', alignItems: 'center' }}>
                                <div className="ts-item">
                                    <span className="ts-label" style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Check In</span>
                                    <span className="ts-val" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{todayStatus.check_in || "--:--"}</span>
                                </div>
                                <div className="ts-item">
                                    <span className="ts-label" style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Check Out</span>
                                    <span className="ts-val" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{todayStatus.check_out || "--:--"}</span>
                                </div>
                                <div className="ts-item">
                                    <span className="ts-label" style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Total Hours</span>
                                    <span className="ts-val" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{todayStatus.total_hours || "--:--"}</span>
                                </div>
                                <div className="ts-item action" style={{ textAlign: 'right' }}>
                                    {!todayStatus.check_in ? (
                                        <button className="btn-punch in" onClick={() => handlePunch('in')} style={{ background: '#334155', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Punch In</button>
                                    ) : (
                                        !todayStatus.check_out ? (
                                            <button className="btn-punch out" onClick={() => handlePunch('out')} style={{ background: 'white', border: '2px solid #334155', color: '#334155', padding: '8px 24px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Punch Out</button>
                                        ) : <span className="completed-badge" style={{ color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}><FaCheckCircle /> Completed</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. VIEWS (TIMELINE / CALENDAR) */}
                    <section className="views-section" style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                        <div className="view-toggle" style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                            <button
                                className={`view-btn ${viewMode === 'timeline' ? 'active' : ''}`}
                                onClick={() => setViewMode('timeline')}
                                style={{ padding: '8px 16px', borderRadius: '8px', border: viewMode === 'timeline' ? 'none' : '1px solid #e2e8f0', background: viewMode === 'timeline' ? '#334155' : 'white', color: viewMode === 'timeline' ? 'white' : '#64748b', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Timeline
                            </button>
                            <button
                                className={`view-btn ${viewMode === 'calendar' ? 'active' : ''}`}
                                onClick={() => setViewMode('calendar')}
                                style={{ padding: '8px 16px', borderRadius: '8px', border: viewMode === 'calendar' ? 'none' : '1px solid #e2e8f0', background: viewMode === 'calendar' ? '#334155' : 'white', color: viewMode === 'calendar' ? 'white' : '#64748b', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Calendar
                            </button>
                        </div>

                        <div className="view-content">
                            {viewMode === 'timeline' ? renderWeeklyTimeline() : renderCalendar()}
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}

export default AttendancePage;
