import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function ApplyLeave({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const today = new Date();
  const todayString = today.toISOString().split('T')[0];

  const [date, setDate] = useState(todayString);
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // పంపిన లీవ్స్ లిస్ట్
  const [myLeaves, setMyLeaves] = useState([]);
  const [listLoading, setListLoading] = useState(true);

  const leaveTypes = ['Casual Leave', 'Sick Leave', 'Emergency Leave'];

  // పాత లీవ్స్ తెచ్చుకోవడం
  const fetchMyLeaves = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "leaves"), where("name", "==", user.name));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // కొత్తవి పైన వచ్చేలా సార్ట్ చేయడం
      data.sort((a, b) => new Date(b.appliedAt?.seconds * 1000) - new Date(a.appliedAt?.seconds * 1000));
      setMyLeaves(data);
    } catch (err) {
      console.error(err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, [user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!date || !reason) {
      setMessage("Please fill all fields.");
      setLoading(false);
      return;
    }

    try {
      const dateParts = date.split('-');
      const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

      await addDoc(collection(db, "leaves"), {
        name: user.name,
        role: user.role,
        leaveType,
        date: formattedDate,
        reason,
        status: 'pending',
        appliedAt: new Date()
      });

      setMessage("Leave Applied Successfully! 🎉");
      setDate(todayString);
      setReason('');
      fetchMyLeaves(); // కొత్త లీవ్ వచ్చాక లిస్ట్ రిఫ్రెష్ చేయడం
      
    } catch (err) {
      console.error(err);
      setMessage("Error applying leave.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>APPLY LEAVE</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Apply for Leave</h2>
          
          {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          <form onSubmit={handleApply}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>📌 Leave Type</label>
                <select className="input-field" value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
                  {leaveTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>📅 Date</label>
                <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
            </div>

            <div className="input-group">
              <label>📝 Reason</label>
              <textarea className="input-field" rows="2" placeholder="Enter reason..." value={reason} onChange={(e) => setReason(e.target.value)} required />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'APPLYING...' : '📤 SUBMIT LEAVE'}
            </button>
          </form>
        </div>

        {/* నా లీవ్ రిక్వెస్ట్స్ */}
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%', marginTop: '20px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '15px', color: 'var(--text-main)' }}>My Leave Requests</h3>
          
          {listLoading ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</p> : myLeaves.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No leaves applied yet.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
              {myLeaves.map((leave) => (
                <div key={leave.id} style={{ background: 'var(--bg-color)', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--text-main)', fontSize: '0.95rem' }}>{leave.date} - {leave.leaveType}</h4>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.8rem' }}>{leave.reason}</p>
                  </div>
                  <span style={{ 
                    color: leave.status === 'approved' ? 'var(--brand-green)' : leave.status === 'pending' ? '#F59E0B' : 'var(--danger)', 
                    fontWeight: 'bold', 
                    fontSize: '0.8rem',
                    textTransform: 'uppercase'
                  }}>
                    {leave.status === 'approved' ? '🟢 Approved' : leave.status === 'pending' ? '🟡 Pending' : '🔴 Rejected'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default ApplyLeave;