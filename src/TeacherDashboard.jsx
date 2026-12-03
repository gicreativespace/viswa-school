import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function TeacherDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [pendingNotices, setPendingNotices] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState(0);

  // "New" ఇండికేటర్ కౌంట్
  const [newNotices, setNewNotices] = useState(0);

  useEffect(() => {
    if (!user) navigate('/teacher-login');
  }, [user, navigate]);

  useEffect(() => {
    const fetchCounts = async () => {
      if (!user) return;
      try {
        // Pending Notices (sent by teacher)
        const q1 = query(
          collection(db, "notices"),
          where("status", "==", "pending"),
          where("sentBy", "==", user.name)
        );
        const snap1 = await getDocs(q1);
        setPendingNotices(snap1.size);

        // Pending Leaves (applied by teacher)
        const q2 = query(
          collection(db, "leaves"),
          where("status", "==", "pending"),
          where("name", "==", user.name),
          where("type", "!=", "student")
        );
        const snap2 = await getDocs(q2);
        setPendingLeaves(snap2.size);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCounts();
  }, [user]);

  // "New" ఇండికేటర్ కౌంట్ తెచ్చుకోవడం (Notice Board కోసం)
  useEffect(() => {
    const fetchNewItems = async () => {
      try {
        const lastSeenNotice = localStorage.getItem('lastSeenNoticeTime') || '0';

        const q1 = query(
          collection(db, "notices"),
          where("status", "==", "approved"),
          where("createdAt", ">", new Date(parseInt(lastSeenNotice)))
        );
        const snap1 = await getDocs(q1);
        setNewNotices(snap1.size);
      } catch (err) {
        console.error("Error fetching new notices:", err);
      }
    };
    fetchNewItems();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('loggedInUser');
    navigate('/');
  };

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

  if (!user) return null;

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
          <h1>TEACHER DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-welcome-card">
          <h2>🌟 {getGreeting()},<br/>{getRespectfulName(user?.name, user?.gender)} 👋</h2>
          <p>"Your guidance shapes young minds."</p>
        </div>

        <div className="grid-container">
          <div className="card" onClick={() => navigate('/teacher-announcement')} style={{ position: 'relative' }}>
            <span className="card-icon">📢</span>
            <h3 className="card-title">Announcement</h3>
            <Badge count={pendingNotices} />
          </div>
          
          <div className="card" onClick={() => navigate('/notice-board')} style={{ position: 'relative' }}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">Notice Board</h3>
            <NewBadge count={newNotices} />
          </div>
          
          <div className="card" onClick={() => navigate('/apply-leave')} style={{ position: 'relative' }}>
            <span className="card-icon">🏖️</span>
            <h3 className="card-title">Apply Leave</h3>
            <Badge count={pendingLeaves} />
          </div>
          
          <div className="card" onClick={() => navigate('/my-submissions')}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">My Submissions</h3>
          </div>
          
          <div className="card" onClick={() => alert('Create Notes Coming Soon')}>
            <span className="card-icon">📝</span>
            <h3 className="card-title">Create Notes</h3>
          </div>
        </div>
      </main>
    </div>
  );
}

export default TeacherDashboard;