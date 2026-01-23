"use client"
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import "../styles/charts.css"

export default function ChartsSection() {
  const weeklyData = [
    { day: "Mon", attendance: 140, expected: 150 },
    { day: "Tue", attendance: 142, expected: 150 },
    { day: "Wed", attendance: 138, expected: 150 },
    { day: "Thu", attendance: 145, expected: 150 },
    { day: "Fri", attendance: 148, expected: 150 },
    { day: "Sat", attendance: 50, expected: 60 },
    { day: "Sun", attendance: 0, expected: 0 },
  ]

  const deptData = [
    { name: "Sales", value: 35 },
    { name: "IT", value: 28 },
    { name: "HR", value: 12 },
    { name: "Finance", value: 20 },
    { name: "Operations", value: 25 },
  ]

  const COLORS = ["#3498db", "#2ecc71", "#e74c3c", "#f39c12", "#9b59b6"]

  return (
    <section className="charts-section">
      <div className="chart-container">
        <div className="chart-card">
          <h3>Weekly Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip contentStyle={{ backgroundColor: "#f5f5f5", border: "1px solid #ddd" }} />
              <Legend />
              <Line
                type="monotone"
                dataKey="attendance"
                stroke="#3498db"
                strokeWidth={2}
                dot={{ fill: "#3498db", r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="expected"
                stroke="#95a5a6"
                strokeWidth={2}
                dot={{ fill: "#95a5a6", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-container">
        <div className="chart-card">
          <h3>Department Attendance Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={deptData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {deptData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}
