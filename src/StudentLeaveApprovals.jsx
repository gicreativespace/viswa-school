import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, updateDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function StudentLeaveApprovals({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchLeaves = async () => {
    try {
      const q = query(
        collection(db, "leaves"),
        where("type", "==", "student"),
        where("status", "==", "pending")
      );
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

  const updateAttendance = async (leave) => {
    try {
      const dateParts = leave.date.split('-');
      const month = `${dateParts[1]}-${dateParts[2]}`;
      const attendanceDocId = `${leave.classId}_${month}`;
      const attendanceRef = doc(db, "attendance", attendanceDocId);
      const attendanceSnap = await getDoc(attendanceRef);

      if (attendanceSnap.exists()) {
        const data = attendanceSnap.data();
        const records = data.records || {};
        if (records[leave.date]) {
          records[leave.date][leave.roll] = 'L';
          await setDoc(attendanceRef, { ...data, records }, { merge: true });
        }
      }
    } catch (err) {
      console.error("Error updating attendance:", err);
    }
  };

  const handleAction = async (leave, newStatus) => {
    try {
      await updateDoc(doc(db, "leaves", leave.id), {
        status: newStatus,
        approvedBy: 'Principal',
        approvedAt: new Date()
      });

      if (newStatus === 'approved') {
        await updateAttendance(leave);
      }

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
          <h1>STUDENT LEAVE APPROVALS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/principal-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Pending Student Leaves</h2>
          
          {message && <p style={{ color: 'var(--brand-green)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : leaves.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No pending student leaves.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {leaves.map((leave) => (
                <div key={leave.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>🧑‍🎓 {leave.studentName}</h4>
                    <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '0.8rem' }}>🟡 PENDING</span>
                  </div>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Class: {leave.classId} | Roll: {leave.roll}</p>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date: {leave.date}</p>
                  <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>Reason: {leave.reason}</p>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleAction(leave, 'approved')} style={{ flex: 1, background: 'var(--brand-green)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>✅ Approve</button>
                    <button onClick={() => handleAction(leave, 'rejected')} style={{ flex: 1, background: 'var(--danger)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>❌ Reject</button>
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

export default StudentLeaveApprovals;