"use client"

import { useEffect, useState } from "react"
import { getDepartments } from "../services/api"
import "../styles/DepartmentSwitch.css"

function DepartmentSwitch({ selectedDepartment, onSelectDepartment }) {
  const [departments, setDepartments] = useState([])

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getDepartments()
        setDepartments(response.departments || [])
      } catch (err) {
        console.error("Error fetching departments:", err)
      }
    }

    fetchDepartments()
  }, [])

  return (
    <div className="department-switch">
      <label>Select Department:</label>
      <select value={selectedDepartment || ""} onChange={(e) => onSelectDepartment(e.target.value || null)}>
        <option value="">All Departments</option>
        {departments.map((dept) => (
          <option key={dept.id} value={dept.id}>
            {dept.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default DepartmentSwitch
