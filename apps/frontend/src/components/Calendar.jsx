import React, { useState } from "react";
import "./Calendar.css";

function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  // ✅ Add your holidays here (month starts from 0 -> Jan = 0, Feb = 1)
  const holidays = [
    { date: new Date(2025, 0, 26), name: "Republic Day" },     // Jan 26
    { date: new Date(2025, 7, 15), name: "Independence Day" }, // Aug 15
    { date: new Date(2025, 9, 2), name: "Gandhi Jayanthi" },   // Oct 02
  ];

  const leaveDays = [
    new Date(2025, 0, 18), // Jan 18 (example leave date)
  ];

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  let daysArray = [];
  for (let i = 0; i < firstDayOfMonth; i++) daysArray.push("");
  for (let i = 1; i <= totalDays; i++) daysArray.push(i);

  const today = new Date();

  return (
    <div className="new-calendar-container">
      <div className="calendar-header">
        <button className="nav-btn" onClick={prevMonth}>◀</button>
        <h3>{currentDate.toLocaleString("default", { month: "long" })} {year}</h3>
        <button className="nav-btn" onClick={nextMonth}>▶</button>
      </div>

      <div className="calendar-days-row">
        {days.map((day) => (
          <div key={day} className="calendar-day-name">{day}</div>
        ))}
      </div>

      <div className="calendar-grid">
        {daysArray.map((date, index) => {
          const isToday =
            date === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

          const isHoliday = holidays.some(
            (h) => h.date.getDate() === date && h.date.getMonth() === month && h.date.getFullYear() === year
          );

          const isLeave = leaveDays.some(
            (l) => l.getDate() === date && l.getMonth() === month && l.getFullYear() === year
          );

          return (
            <div
              key={index}
              className={`calendar-date 
                ${isToday ? "today" : ""} 
                ${isHoliday ? "holiday-date" : ""} 
                ${isLeave ? "leave-date" : ""}
              `}
              title={isHoliday ? holidays.find(h => h.date.getDate() === date).name : ""}
            >
              {date}
            </div>
          );
        })}
      </div>

      <div className="calendar-legend">
        <span><span className="legend holiday"></span> Govt Holiday</span>
        <span><span className="legend leave"></span> Leave</span>
      </div>
    </div>
  );
}

export default Calendar;
