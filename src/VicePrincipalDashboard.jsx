import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, getDoc, query, where } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function VicePrincipalDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [pendingStudentLeaves, setPendingStudentLeaves] = useState(0);

  // "New" ఇండికేటర్ కౌంట్స్
  const [newNotices, setNewNotices] = useState(0);
  const [newDiaries, setNewDiaries] = useState(0);

  useEffect(() => {
    if (!user) navigate('/principal-login');
  }, [user, navigate]);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const q1 = query(collection(db, "ediary"), where("status", "==", "pending"));
        const snap1 = await getDocs(q1);
        const q2 = query(collection(db, "attendance"), where("status", "==", "pending"));
        const snap2 = await getDocs(q2);
        setPendingApprovals(snap1.size + snap2.size);

        const q3 = query(collection(db, "leaves"), where("status", "==", "pending"), where("type", "!=", "student"));
        const snap3 = await getDocs(q3);
        setPendingLeaves(snap3.size);

        const q4 = query(collection(db, "leaves"), where("status", "==", "pending"), where("type", "==", "student"));
        const snap4 = await getDocs(q4);
        setPendingStudentLeaves(snap4.size);
      } catch (err) {
        console.error("Error fetching counts:", err);
      }
    };
    fetchCounts();
  }, []);

  // "New" ఇండికేటర్ కౌంట్స్ తెచ్చుకోవడం
  useEffect(() => {
    const fetchNewItems = async () => {
      try {
        const lastSeenNotice = localStorage.getItem('lastSeenNoticeTime') || '0';
        const lastSeenDiary = localStorage.getItem('lastSeenDiaryTime') || '0';

        const q1 = query(
          collection(db, "notices"),
          where("status", "==", "approved"),
          where("createdAt", ">", new Date(parseInt(lastSeenNotice)))
        );
        const snap1 = await getDocs(q1);
        setNewNotices(snap1.size);

        const q2 = query(
          collection(db, "ediary"),
          where("status", "==", "approved"),
          where("updatedAt", ">", new Date(parseInt(lastSeenDiary)))
        );
        const snap2 = await getDocs(q2);
        setNewDiaries(snap2.size);
      } catch (err) {
        console.error("Error fetching new items:", err);
      }
    };
    fetchNewItems();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getRespectfulName = (name, gender, role) => {
    if (!name) return "";
    let prefix = (gender === 'female') ? 'Smt. ' : 'Sri ';
    let roleStr = role ? ` (${role.replace('-', ' ').toUpperCase()})` : '';
    return `${prefix}${name} Garu${roleStr}`;
  };

  const handleLogout = () => {
    sessionStorage.removeItem('loggedInUser');
    localStorage.removeItem('loggedInUser');
    navigate('/');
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
          <h1>VICE PRINCIPAL DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-welcome-card">
          <h2>🌟 {getGreeting()},<br/>{getRespectfulName(user?.name, user?.gender, user?.role)} 👋</h2>
          <p>"Your support strengthens our institution."</p>
        </div>

        <div className="grid-container">
          <div className="card" onClick={() => navigate('/approvals')} style={{ position: 'relative' }}>
            <span className="card-icon">✅</span><h3 className="card-title">Approvals</h3>
            <Badge count={pendingApprovals} />
          </div>
          <div className="card" onClick={() => navigate('/leave-approvals')} style={{ position: 'relative' }}>
            <span className="card-icon">🏖️</span><h3 className="card-title">Leave Approvals</h3>
            <Badge count={pendingLeaves} />
          </div>
          <div className="card" onClick={() => navigate('/student-leave-approvals')} style={{ position: 'relative' }}>
            <span className="card-icon">🧑‍🎓</span><h3 className="card-title">Student Leaves</h3>
            <Badge count={pendingStudentLeaves} />
          </div>
          <div className="card" onClick={() => navigate('/reports')}>
            <span className="card-icon">📊</span><h3 className="card-title">Attendance</h3>
          </div>
          <div className="card" onClick={() => navigate('/ediary-board')} style={{ position: 'relative' }}>
            <span className="card-icon">📖</span><h3 className="card-title">e-Diary Board</h3>
            <NewBadge count={newDiaries} />
          </div>
          <div className="card" onClick={() => navigate('/notice-board')} style={{ position: 'relative' }}>
            <span className="card-icon">📋</span><h3 className="card-title">Notice Board</h3>
            <NewBadge count={newNotices} />
          </div>
          <div className="card" onClick={() => navigate('/create-notice')}>
            <span className="card-icon">📢</span><h3 className="card-title">Create Notice</h3>
          </div>
          <div className="card" onClick={() => navigate('/my-submissions')}>
            <span className="card-icon">📋</span><h3 className="card-title">My Submissions</h3>
          </div>
        </div>
      </main>
    </div>
  );
}

export default VicePrincipalDashboard;