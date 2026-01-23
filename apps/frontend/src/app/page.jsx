"use client"

import { useState } from "react"
import Header from "../components/Header"
import SummaryCards from "../components/SummaryCards"
import ChartsSection from "../components/ChartsSection"
import AttendanceTable from "../components/AttendanceTable"
import Footer from "../components/Footer"
import "./attendance.css"

export default function AttendancePage() {
  const [filterDept, setFilterDept] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  return (
    <div className="attendance-container">
      <Header />
      <div className="attendance-content">
        <SummaryCards />
        <ChartsSection />
        <AttendanceTable
          filterDept={filterDept}
          setFilterDept={setFilterDept}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
      </div>
      <Footer />
    </div>
  )
}
