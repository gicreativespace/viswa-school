import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolData } from './classData';
import './App.css';

function OfficeExams({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState('Class 1');

  const examSchedule = [
    { date: '05-11-2026', subject: 'Telugu', time: '9:30 AM - 12:30 PM' },
    { date: '07-11-2026', subject: 'Hindi', time: '9:30 AM - 12:30 PM' },
    { date: '09-11-2026', subject: 'English', time: '9:30 AM - 12:30 PM' },
    { date: '11-11-2026', subject: 'Maths', time: '9:30 AM - 12:30 PM' },
    { date: '13-11-2026', subject: 'EVS', time: '9:30 AM - 12:30 PM' },
  ];

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>EXAM SCHEDULE</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Exam Timetable</h2>

          <div className="input-group">
            <label>Select Class</label>
            <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {Object.keys(schoolData).map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--brand-blue)', color: 'white' }}>
                  <th style={{ padding: '12px', borderRadius: '8px 0 0 0' }}>Date</th>
                  <th style={{ padding: '12px' }}>Subject</th>
                  <th style={{ padding: '12px', borderRadius: '0 8px 0 0' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {examSchedule.map((exam, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px', color: 'var(--text-main)', fontWeight: 'bold' }}>{exam.date}</td>
                    <td style={{ padding: '12px', color: 'var(--brand-blue)', fontWeight: 'bold' }}>{exam.subject}</td>
                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{exam.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OfficeExams;