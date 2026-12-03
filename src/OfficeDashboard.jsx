import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function OfficeDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [newNotices, setNewNotices] = useState(0);

  useEffect(() => {
    if (!user) navigate('/office-login');
  }, [user, navigate]);

  // "New" ఇండికేటర్ కౌంట్ (చివరిసారి చూసిన తర్వాత)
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
          <h1>OFFICE DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-welcome-card">
          <h2>🌟 {getGreeting()},<br/>{getRespectfulName(user?.name, user?.gender)} 👋</h2>
          <p>"Your service keeps the school running smoothly."</p>
        </div>

        <div className="grid-container">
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
          
          <div className="card" onClick={() => navigate('/office-timetable')}>
            <span className="card-icon">⏰</span>
            <h3 className="card-title">Class Time Table</h3>
          </div>
          
          <div className="card" onClick={() => alert('Announcement Coming Soon')}>
            <span className="card-icon">📢</span>
            <h3 className="card-title">Announcement</h3>
          </div>
          
          <div className="card" onClick={() => navigate('/notice-board')} style={{ position: 'relative' }}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">Notice Board</h3>
            <NewBadge count={newNotices} />
          </div>
          
          <div className="card" onClick={() => navigate('/my-submissions')}>
            <span className="card-icon">📋</span>
            <h3 className="card-title">My Submissions</h3>
          </div>

          <div className="card" onClick={() => navigate('/apply-leave')}>
            <span className="card-icon">🏖️</span>
            <h3 className="card-title">Apply Leave</h3>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OfficeDashboard;