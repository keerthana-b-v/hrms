import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { getToken, logout } from "../../utils/auth";
import { FaDollarSign, FaDownload, FaFileInvoiceDollar, FaCalendarAlt, FaCheckCircle } from "react-icons/fa";

const Payroll = () => {
  const [ctc, setCtc] = useState(0);
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = getToken();
        const res = await fetch("http://localhost:5000/api/onboarding/progress", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setCtc(data.ctc || 0);
          // In a real app, you'd fetch payslips from a /payroll/history endpoint
          // For now, if CTC is set, we can mock one current payslip or show empty if brand new
          setPayslips([]); 
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container">
        <Topbar title="My Payslips" subtitle="Access and download your monthly salary statements" />

        <div className="content-area" style={{ marginTop: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
            
            {/* Quick Summary Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', padding: '32px', borderRadius: '20px', color: 'white', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <div style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                    <FaDollarSign size={24} />
                  </div>
                  <span style={{ fontWeight: '600', opacity: 0.8 }}>Annual Income</span>
                </div>
                <h2 style={{ fontSize: '2.5rem', margin: 0, fontWeight: '800' }}>₹{(ctc / 100000).toFixed(1)}L</h2>
                <p style={{ marginTop: '8px', fontSize: '0.875rem', opacity: 0.7 }}>Current Annual CTC</p>
                <div style={{ marginTop: '32px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                        <span style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6 }}>EST. MONTHLY</span>
                        <span style={{ fontWeight: '700' }}>₹{Math.round(ctc / 12).toLocaleString()}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <span style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6 }}>NEXT PAYDAY</span>
                        <span style={{ fontWeight: '700' }}>Mar 1, 2026</span>
                    </div>
                </div>
              </div>

              <div style={{ background: '#fff', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 16px', color: '#0f172a' }}>Tax Declaration</h4>
                <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>Please ensure your investment declarations are submitted by Feb 15th for the current tax year.</p>
                <button style={{ width: '100%', marginTop: '16px', padding: '12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', cursor: 'pointer', fontWeight: '600', color: '#334155' }}>Update Declarations</button>
              </div>
            </div>

            {/* Payslips Table */}
            <div style={{ background: '#fff', padding: '32px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 24px', fontWeight: '800', color: '#0f172a' }}>Payroll History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {loading ? (
                       <p style={{ textAlign: "center", color: "#64748b" }}>Loading payroll data...</p>
                    ) : payslips.length === 0 ? (
                       <div style={{ textAlign: "center", padding: "40px", background: "#f8fafc", borderRadius: "16px", border: "2px dashed #e2e8f0" }}>
                          <FaFileInvoiceDollar size={32} style={{ color: "#cbd5e1", marginBottom: "12px" }} />
                          <h4 style={{ color: "#64748b", margin: 0 }}>No payslips generated yet</h4>
                          <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: "4px" }}>Your first payslip will appear here at the end of the month.</p>
                       </div>
                    ) : (
                      payslips.map(slip => (
                        <div key={slip.id} style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            padding: '20px', 
                            borderRadius: '16px', 
                            border: '1px solid #f1f5f9',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f5f9'}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FaFileInvoiceDollar size={20} />
                                </div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#1e293b' }}>{slip.month}</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                                        <span style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}><FaCalendarAlt size={10} /> {slip.date}</span>
                                        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}><FaCheckCircle size={10} /> {slip.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <span style={{ fontWeight: '800', color: '#0f172a' }}>{slip.amount}</span>
                                <button style={{ 
                                    background: '#f8fafc', 
                                    border: '1px solid #e2e8f0', 
                                    padding: '8px 16px', 
                                    borderRadius: '8px', 
                                    fontSize: '13px', 
                                    fontWeight: '600', 
                                    color: '#475569',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer'
                                }}>
                                    <FaDownload size={14} /> Payslip
                                </button>
                            </div>
                        </div>
                      ))
                    )}
                </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default Payroll;
