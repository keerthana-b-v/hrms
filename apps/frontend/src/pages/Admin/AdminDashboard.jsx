import React from 'react';
import { logout } from '../../utils/auth'; 

function AdminDashboard() {
  
  const handleLogout = () => {
    logout(); 
  };

  return (
    <div style={{ 
      padding: '20px', 
      textAlign: 'center', 
      backgroundColor: '#f8f9fa', 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h1>Welcome to the **Admin Dashboard!** 👑</h1>
        <p style={{ color: '#6c757d', marginBottom: '30px' }}>
          Authentication and role-based routing are now successful.
        </p>
        
        <button 
          onClick={handleLogout} 
          style={{
            marginTop: '20px', 
            padding: '12px 24px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          LOGOUT
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;