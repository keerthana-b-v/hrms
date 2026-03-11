import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { getToken, logout } from "../../utils/auth";
import { FaFilePdf, FaFileImage, FaDownload, FaFileUpload, FaCheckCircle, FaClock, FaTimesCircle } from "react-icons/fa";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/onboarding/progress", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data?.documents) {
        // Convert the object to an array
        const docsArray = Object.entries(data.data.documents).map(([type, info]) => ({
          type,
          ...info
        }));
        setDocuments(docsArray);
      }
    } catch (e) {
      console.error("Error fetching documents:", e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'verified':
        return <span style={{ color: '#16a34a', background: '#f0fdf4', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><FaCheckCircle size={10} /> Verified</span>;
      case 'rejected':
        return <span style={{ color: '#dc2626', background: '#fef2f2', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><FaTimesCircle size={10} /> Rejected</span>;
      default:
        return <span style={{ color: '#d97706', background: '#fffbeb', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><FaClock size={10} /> Pending Review</span>;
    }
  };

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container">
        <Topbar title="My Documents" subtitle="Manage and view your uploaded professional documents" />

        <div className="content-area" style={{ marginTop: '24px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Personal Vault</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.875rem' }}>All your verified documents are stored securely here.</p>
              </div>
              <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#334155', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}>
                <FaFileUpload /> Upload New
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>Loading vault...</div>
            ) : documents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px', background: '#f8fafc', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
                <FaFilePdf size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                <h4 style={{ color: '#64748b', margin: 0 }}>No documents found</h4>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>Your onboarding documents will appear here once approved.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                {documents.map((doc, idx) => (
                  <div key={idx} style={{ 
                    padding: '20px', 
                    borderRadius: '16px', 
                    border: '1px solid #f1f5f9', 
                    background: '#fff',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.05)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = '#f1f5f9';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                      <div style={{ 
                        width: '48px', height: '48px', borderRadius: '12px', 
                        background: '#f8fafc', display: 'flex', alignItems: 'center', 
                        justifyContent: 'center', color: '#64748b' 
                      }}>
                        {doc.type.toLowerCase().includes('photo') ? <FaFileImage size={24} /> : <FaFilePdf size={24} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#1e293b', fontWeight: '700' }}>{doc.type}</h4>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#94a3b8', wordBreak: 'break-all' }}>{doc.filename || 'No file uploaded'}</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {getStatusBadge(doc.status)}
                      <button 
                        onClick={() => {
                          const url = `http://localhost:5000/api/onboarding/files/${doc.filename}`;
                          window.open(url, '_blank');
                        }}
                        style={{ 
                          background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', 
                          cursor: 'pointer', padding: '8px 16px', borderRadius: '8px',
                          display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px',
                          fontWeight: '600'
                        }}
                      >
                        <FaDownload size={14} /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Documents;
