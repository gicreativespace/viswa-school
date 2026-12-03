import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function InchargeDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [classStatus, setClassStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [pendingStudentLeaves, setPendingStudentLeaves] = useState(0);
  const [newNotices, setNewNotices] = useState(0);

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  const todayDate = `${dd}-${mm}-${yyyy}`;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getRespectfulName = (name, gender) => {
    if (!name) return "";
    let prefix = (gender === 'female') ? 'Smt. ' : 'Sri ';
    return `${prefix}${name} Garu`;
  };

  useEffect(() => {
    const fetchStatus = async () => {
      if (!user || !user.assignments) {
        setLoading(false);
        return;
      }

      try {
        const assignedClasses = user.assignments.map(a => a.class);
        const statusData = [];

        for (const cls of assignedClasses) {
          const attDocId = `${cls}_${mm}-${yyyy}`;
          const attRef = doc(db, "attendance", attDocId);
          const attSnap = await getDoc(attRef);
          let isAttDone = false;
          
          if (attSnap.exists()) {
            const data = attSnap.data();
            if (data.records && data.records[todayDate]) isAttDone = true;
          }

          const diaryDocId = `${cls}_${todayDate}`;
          const diaryRef = doc(db, "ediary", diaryDocId);
          const diarySnap = await getDoc(diaryRef);
          let isDiaryDone = false;
          
          if (diarySnap.exists()) {
             isDiaryDone = true;
          }

          statusData.push({
            className: cls,
            attendance: isAttDone ? 'done' : 'pending',
            diary: isDiaryDone ? 'done' : 'pending'
          });
        }

        statusData.sort((a, b) => {
          const numA = parseInt(a.className.replace(/[^0-9]/g, '')) || 0;
          const numB = parseInt(b.className.replace(/[^0-9]/g, '')) || 0;
          return numA - numB;
        });

        setClassStatus(statusData);
      } catch (err) {
        console.error("Error fetching status:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [user, todayDate, mm, yyyy]);

  // Incharge కి pending student leaves కౌంట్
  useEffect(() => {
    const fetchCounts = async () => {
      if (!user || !user.assignments) return;
      try {
        const assignedClasses = user.assignments.map(a => a.class);
        let total = 0;
        for (const cls of assignedClasses) {
          const q = query(
            collection(db, "leaves"),
            where("status", "==", "pending"),
            where("type", "==", "student"),
            where("classId", "==", cls)
          );
          const snap = await getDocs(q);
          total += snap.size;
        }
        setPendingStudentLeaves(total);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCounts();
  }, [user]);

  // "New" నోటీసులు కౌంట్ (చివరిసారి చూసిన తర్వాత)
  useEffect(() => {
    const fetchNewNotices = async () => {
      try {
        const lastSeenNotice = localStorage.getItem('lastSeenNoticeTime') || '0';
        const q = query(
          collection(db, "notices"),
          where("status", "==", "approved"),
          where("createdAt", ">", new Date(parseInt(lastSeenNotice)))
        );
        const snap = await getDocs(q);
        setNewNotices(snap.size);
      } catch (err) {
        console.error("Error fetching new notices:", err);
      }
    };
    fetchNewNotices();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('loggedInUser');
    navigate('/');
  };

  const renderStatus = (status, type) => {
    if (status === 'done') {
      return <span style={{ color: 'var(--brand-green)', fontWeight: 'bold' }}>✅ {type === 'diary' ? 'Sent' : 'Done'}</span>;
    }
    return <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>🟡 Pending</span>;
  };

  const allDone = classStatus.length > 0 && classStatus.every(c => c.attendance === 'done' && c.diary === 'done');
  const hasPending = classStatus.some(c => c.attendance === 'pending' || c.diary === 'pending');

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
          <h1>INCHARGE DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content" style={{ paddingTop: '130px' }}>
        <div className="premium-welcome-card" style={{ marginBottom: '20px' }}>
          <h2>🌟 {getGreeting()},<br/>{getRespectfulName(user?.name, user?.gender)} 👋</h2>
          <p>"Your dedication to students is commendable."</p>
        </div>

        {!loading && classStatus.length > 0 && (
          <div 
            onClick={() => setShowDetails(!showDetails)}
            style={{ 
              background: hasPending ? 'rgba(245, 158, 11, 0.1)' : 'rgba(80, 184, 108, 0.1)', 
              border: `1px solid ${hasPending ? '#F59E0B' : 'var(--brand-green)'}`,
              borderRadius: '12px', padding: '15px', marginBottom: '20px', width: '100%', maxWidth: '600px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer'
            }}
          >
            <h4 style={{ margin: 0, color: hasPending ? '#F59E0B' : 'var(--brand-green)', fontSize: '1rem', fontWeight: 'bold' }}>
              {hasPending ? '🟡 Today\'s Job Pending!' : '🟢 Today\'s Job Completed!'}
            </h4>
            <span style={{ color: 'var(--brand-blue)', fontWeight: 'bold', fontSize: '0.9rem' }}>
              {showDetails ? 'Hide' : 'View'}
            </span>
          </div>
        )}

        {showDetails && (
          <div style={{ width: '100%', maxWidth: '600px', marginBottom: '20px' }}>
            <h3 style={{ color: 'var(--text-main)', marginBottom: '15px', fontSize: '1.1rem' }}>Class-wise Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {classStatus.map((item, index) => (
                <div key={index} style={{ background: 'var(--card-bg)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <h4 style={{ color: 'var(--text-main)', margin: '0 0 10px 0' }}>🏫 {item.className}</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>📊 Attendance:</span>
                    {renderStatus(item.attendance, 'attendance')}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '5px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>📖 e-Diary:</span>
                    {renderStatus(item.diary, 'diary')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid-container">
          <div className="card" onClick={() => navigate('/attendance')} style={{ position: 'relative' }}>
            <span className="card-icon">📊</span>
            <h3 className="card-title">Attendance</h3>
          </div>
          <div className="card" onClick={() => navigate('/ediary')} style={{ position: 'relative' }}>
            <span className="card-icon">📖</span>
            <h3 className="card-title">e-Diary</h3>
          </div>
          <div className="card" onClick={() => navigate('/notice-board')} style={{ position: 'relative' }}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">Notice Board</h3>
            <NewBadge count={newNotices} />
          </div>
          <div className="card" onClick={() => alert('Announcement Coming Soon')}>
            <span className="card-icon">📢</span>
            <h3 className="card-title">Announcement</h3>
          </div>
          <div className="card" onClick={() => navigate('/apply-leave')}>
            <span className="card-icon">🏖️</span>
            <h3 className="card-title">Apply Leave</h3>
          </div>
          
          <div className="card" onClick={() => navigate('/my-submissions')}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">My Submissions</h3>
          </div>

          <div className="card" onClick={() => navigate('/create-classroom')}>
            <span className="card-icon">🏫</span>
            <h3 className="card-title">Create/Edit Class</h3>
          </div>
        </div>
      </main>
    </div>
  );
}

export default InchargeDashboard;