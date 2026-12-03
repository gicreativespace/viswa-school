import React from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function SchoolDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();

  const handleCardClick = (role) => {
    if (role === 'Principal' || role === 'Vice Principal') {
      const selectedRole = role === 'Principal' ? 'principal' : 'vice-principal';
      navigate('/principal-login', { state: { selectedRole } });
    } 
    else if (role === 'Incharge') {
      navigate('/incharge-login');
    } 
    else if (role === 'Teacher') { 
      navigate('/teacher-login');
    } 
    else if (role === 'Office Staff') { // <-- ఇది యాడ్ చేయండి
      navigate('/office-login');
    } 
    else {
      alert(`${role} Login Screen Coming Soon!`);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>SCHOOL DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/welcome')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>
      <main className="main-content">
        <h2 className="page-title">Select Your Role</h2>
        <p className="welcome-note">"Choose your designated portal to continue."</p>
        <div className="grid-container">
          <div className="card" onClick={() => handleCardClick('Principal')}>
            <span className="card-icon">👨‍💼</span><h3 className="card-title">Principal</h3>
          </div>
          <div className="card" onClick={() => handleCardClick('Vice Principal')}>
            <span className="card-icon">👨‍💼</span><h3 className="card-title">Vice Principal</h3>
          </div>
          <div className="card" onClick={() => handleCardClick('Teacher')}>
            <span className="card-icon">🧑‍🏫</span><h3 className="card-title">Teacher</h3>
          </div>
          <div className="card" onClick={() => handleCardClick('Incharge')}>
            <span className="card-icon">🧑‍💼</span><h3 className="card-title">Incharge</h3>
          </div>
          <div className="card" style={{ gridColumn: 'span 2' }} onClick={() => handleCardClick('Office Staff')}>
            <span className="card-icon">🏢</span><h3 className="card-title">Office Staff</h3>
          </div>
        </div>
      </main>
    </div>
  );
}
export default SchoolDashboard;