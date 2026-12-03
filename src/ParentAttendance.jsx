import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function ParentAttendance({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [parentData] = useState(() => {
    const data = JSON.parse(sessionStorage.getItem('loggedInParent'));
    return data || { children: [], activeChildIndex: 0 };
  });
  
  const activeChild = parentData.children[parentData.activeChildIndex] || parentData.children[0];

  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(`${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`);

  const getMonthOptions = () => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const value = `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
      const label = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      months.push({ value, label });
    }
    return months;
  };

  const monthOptions = getMonthOptions();
  const monthName = monthOptions.find(m => m.value === selectedMonth)?.label || selectedMonth;

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!activeChild) return;
      setLoading(true);
      try {
        const attDocId = `${activeChild.classId}_${selectedMonth}`;
        const attRef = doc(db, "attendance", attDocId);
        const attSnap = await getDoc(attRef);
        
        if (attSnap.exists()) {
          const data = attSnap.data();
          if (data.records) {
            const childAttendance = {};
            Object.keys(data.records).forEach(date => {
              childAttendance[date] = data.records[date][activeChild.roll] || 'N/A';
            });
            setAttendance(childAttendance);
          } else {
            setAttendance({});
          }
        } else {
          setAttendance({});
        }

        // చివరిసారి చూసిన సమయాన్ని అప్‌డేట్ చేయండి
        localStorage.setItem('lastSeenParentAttendanceTime', Date.now().toString());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [activeChild, selectedMonth]);

  if (!activeChild) return null;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>CHILD ATTENDANCE</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/parent-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '5px' }}>{activeChild.name}'s Attendance</h2>
          <p className="welcome-note" style={{ marginBottom: '20px' }}>{activeChild.classId} - Roll {activeChild.roll}</p>

          <div className="input-group">
            <label>📅 Select Month</label>
            <select className="input-field" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
              {monthOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : Object.keys(attendance).length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No attendance records for this month.</p> : (
            <>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', justifyContent: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--brand-green)' }}>🟢 Present</span>
                <span style={{ color: 'var(--danger)' }}>🔴 Absent</span>
                <span style={{ color: '#F59E0B' }}>🟡 Leave</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
                {Object.keys(attendance).sort().map((date) => {
                  const status = attendance[date];
                  const color = status === 'P' ? 'var(--brand-green)' : status === 'A' ? 'var(--danger)' : '#F59E0B';
                  return (
                    <div key={date} style={{ background: 'var(--bg-color)', padding: '10px', borderRadius: '8px', textAlign: 'center', border: `2px solid ${color}` }}>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{date.slice(0, 5)}</p>
                      <h4 style={{ margin: '5px 0 0 0', color: color }}>{status}</h4>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default ParentAttendance;