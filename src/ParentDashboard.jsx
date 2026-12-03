import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function ParentDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [parentData, setParentData] = useState(() => {
    const data = JSON.parse(sessionStorage.getItem('loggedInParent'));
    return data || { children: [], activeChildIndex: 0 };
  });
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [newDiaries, setNewDiaries] = useState(0);
  const [newAttendance, setNewAttendance] = useState(0);

  const activeChild = parentData.children[parentData.activeChildIndex] || parentData.children[0];

  useEffect(() => {
    if (!parentData.children || parentData.children.length === 0) {
      navigate('/parent-login');
    }
  }, [parentData, navigate]);

  useEffect(() => {
    const fetchCounts = async () => {
      if (!activeChild) return;
      try {
        const q = query(
          collection(db, "leaves"),
          where("status", "==", "pending"),
          where("type", "==", "student"),
          where("studentName", "==", activeChild.name),
          where("classId", "==", activeChild.classId)
        );
        const snap = await getDocs(q);
        setPendingLeaves(snap.size);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCounts();
  }, [activeChild]);

  useEffect(() => {
    const fetchNewItems = async () => {
      if (!activeChild) return;
      try {
        const lastSeenDiary = localStorage.getItem('lastSeenParentDiaryTime') || '0';
        const lastSeenAttendance = localStorage.getItem('lastSeenParentAttendanceTime') || '0';

        const q2 = query(
          collection(db, "ediary"),
          where("classId", "==", activeChild.classId),
          where("status", "==", "approved"),
          where("updatedAt", ">", new Date(parseInt(lastSeenDiary)))
        );
        const snap2 = await getDocs(q2);
        setNewDiaries(snap2.size);

        const today = new Date();
        const currentMonth = `${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
        const q3 = query(
          collection(db, "attendance"),
          where("classId", "==", activeChild.classId),
          where("month", "==", currentMonth),
          where("updatedAt", ">", new Date(parseInt(lastSeenAttendance)))
        );
        const snap3 = await getDocs(q3);
        setNewAttendance(snap3.size);
      } catch (err) {
        console.error("Error fetching new items:", err);
      }
    };
    fetchNewItems();
  }, [activeChild]);

  const handleLogout = () => {
    sessionStorage.removeItem('loggedInParent');
    navigate('/');
  };

  const handleSelectChild = (index) => {
    const updated = { ...parentData, activeChildIndex: index };
    setParentData(updated);
    sessionStorage.setItem('loggedInParent', JSON.stringify(updated));
  };

  if (!parentData.children || parentData.children.length === 0) return null;

  // మొదటి లైన్: Welcome
  const getMagicMessage = () => {
    const parentName = activeChild.parentName || 'Parent';
    const relation = activeChild.relation || 'Guardian';
    let prefix = 'Sri';
    if (relation === 'Mother') prefix = 'Smt.';
    return `Welcome, ${prefix} ${parentName}!`;
  };

  // రెండో లైన్: పిల్లల గురించి
  const getChildMessage = () => {
    return `Your child ${activeChild.name} is doing great in ${activeChild.classId}.`;
  };

  // మూడో లైన్: పాఠశాల గురించి
  const getSchoolMessage = () => {
    return `We are happy to have you as part of our school.`;
  };

  const Badge = ({ count, color = 'var(--danger)' }) => {
    if (count === 0) return null;
    return (
      <span style={{
        position: 'absolute', top: '8px', right: '8px',
        background: color, color: 'white', borderRadius: '50%',
        width: '20px', height: '20px', fontSize: '0.7rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold'
      }}>
        {count > 9 ? '9+' : count}
      </span>
    );
  };

  const NewBadge = ({ count }) => {
    if (count === 0) return null;
    return (
      <span style={{
        position: 'absolute', top: '8px', right: '8px',
        background: 'var(--brand-green)', color: 'white', borderRadius: '12px',
        padding: '2px 8px', fontSize: '0.7rem', fontWeight: 'bold'
      }}>
        {count} New
      </span>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>PARENT DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-welcome-card" style={{ marginBottom: '25px' }}>
          <h2>👨‍👩‍👧 {getMagicMessage()}</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '5px' }}>{getChildMessage()}</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--brand-blue)', marginTop: '5px', fontWeight: '500' }}>{getSchoolMessage()}</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            📚 {activeChild.classId} | Roll {activeChild.roll}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', justifyContent: 'center' }}>
          {parentData.children.map((child, index) => (
            <button
              key={index}
              onClick={() => handleSelectChild(index)}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                border: '2px solid var(--brand-blue)',
                background: parentData.activeChildIndex === index ? 'var(--brand-blue)' : 'transparent',
                color: parentData.activeChildIndex === index ? 'white' : 'var(--brand-blue)',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              {child.name}
            </button>
          ))}
          <button
            onClick={() => navigate('/add-child')}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '2px dashed var(--brand-blue)',
              background: 'transparent',
              color: 'var(--brand-blue)',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            ➕ Add Kid
          </button>
        </div>

        <div className="grid-container">
          <div className="card" onClick={() => navigate('/parent-ediary')} style={{ position: 'relative' }}>
            <span className="card-icon">📖</span>
            <h3 className="card-title">View e-Diary</h3>
            <NewBadge count={newDiaries} />
          </div>

          <div className="card" onClick={() => navigate('/parent-attendance')} style={{ position: 'relative' }}>
            <span className="card-icon">📊</span>
            <h3 className="card-title">Attendance</h3>
            <NewBadge count={newAttendance} />
          </div>

          <div className="card" onClick={() => navigate('/student-leave')} style={{ position: 'relative' }}>
            <span className="card-icon">🏖️</span>
            <h3 className="card-title">Apply Leave</h3>
            <Badge count={pendingLeaves} />
          </div>

          <div className="card" onClick={() => navigate('/office-fees')}>
            <span className="card-icon">💰</span>
            <h3 className="card-title">Fees Details</h3>
          </div>

          <div className="card" onClick={() => navigate('/office-bus')}>
            <span className="card-icon">🚌</span>
            <h3 className="card-title">Bus Routes</h3>
          </div>

          <div className="card" onClick={() => navigate('/office-exams')}>
            <span className="card-icon">📅</span>
            <h3 className="card-title">Exam Schedule</h3>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ParentDashboard;