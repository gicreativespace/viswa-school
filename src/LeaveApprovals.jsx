import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function LeaveApprovals({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchLeaves = async () => {
    try {
      const q = query(collection(db, "leaves"), where("status", "==", "pending"));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLeaves(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleAction = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "leaves", id), {
        status: newStatus,
        approvedBy: 'Principal',
        approvedAt: new Date()
      });
      setMessage(`Leave ${newStatus}! ✅`);
      fetchLeaves();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage("Error updating leave.");
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>LEAVE APPROVALS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/principal-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Pending Leaves</h2>
          
          {message && <p style={{ color: 'var(--brand-green)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : leaves.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No pending leaves.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {leaves.map((leave) => (
                <div key={leave.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>🧑‍🏫 {leave.name}</h4>
                    <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '0.8rem' }}>🟡 PENDING</span>
                  </div>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Role: {leave.role}</p>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date: {leave.date}</p>
                  <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>Reason: {leave.reason}</p>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleAction(leave.id, 'approved')} style={{ flex: 1, background: 'var(--brand-green)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>✅ Approve</button>
                    <button onClick={() => handleAction(leave.id, 'rejected')} style={{ flex: 1, background: 'var(--danger)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>❌ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default LeaveApprovals;