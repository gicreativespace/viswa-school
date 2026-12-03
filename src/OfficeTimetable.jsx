import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolData } from './classData';
import './App.css';

function OfficeTimetable({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState('Class 1');

  // డెమో కోసం టైమ్ టేబుల్
  const timetable = [
    { period: '1st (9:30 - 10:15)', subject: 'Telugu' },
    { period: '2nd (10:15 - 11:00)', subject: 'English' },
    { period: '3rd (11:00 - 11:45)', subject: 'Maths' },
    { period: 'Break (11:45 - 12:00)', subject: 'Lunch Break' },
    { period: '4th (12:00 - 12:45)', subject: 'Science' },
    { period: '5th (12:45 - 1:30)', subject: 'Social' },
  ];

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>CLASS TIME TABLE</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/office-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Class Timetable</h2>

          <div className="input-group">
            <label>Select Class</label>
            <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {Object.keys(schoolData).map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div style={{ background: 'var(--bg-color)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
            {timetable.map((item, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', borderBottom: index !== timetable.length - 1 ? '1px solid var(--border-light)' : 'none', background: item.subject === 'Lunch Break' ? 'rgba(245, 158, 11, 0.1)' : 'transparent' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>{item.period}</span>
                <span style={{ color: item.subject === 'Lunch Break' ? '#F59E0B' : 'var(--brand-blue)', fontWeight: 'bold' }}>{item.subject}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default OfficeTimetable;