import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import './App.css';

function TeacherAnnouncement({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [target, setTarget] = useState('School');
  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  const todayDate = `${dd}-${mm}-${yyyy}`;

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!title || !details) {
      setMessage("Please fill all fields.");
      setLoading(false);
      return;
    }

    try {
      await addDoc(collection(db, "notices"), {
        title,
        details,
        target,
        classId: target === 'Class' ? selectedClass : null,
        date: todayDate,
        sentBy: user.name,
        role: 'teacher',
        status: 'pending', // Teacher పంపేది కాబట్టి అప్రూవల్ కావాలి
        createdAt: new Date()
      });

      setMessage("Announcement Sent for Approval! 🎉");
      setTitle('');
      setDetails('');
      setTimeout(() => navigate('/teacher-dashboard'), 1500);
    } catch (err) {
      console.error(err);
      setMessage("Error sending announcement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>CREATE ANNOUNCEMENT</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/teacher-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>New Announcement</h2>

          {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          <form onSubmit={handleSend}>
            <div className="input-group">
              <label>Send To</label>
              <select className="input-field" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="School">Whole School</option>
                <option value="Class">My Class</option>
              </select>
            </div>

            {target === 'Class' && (
              <div className="input-group">
                <label>Select Class</label>
                <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                  {Object.keys(schoolData).map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="input-group">
              <label>📝 Title</label>
              <input type="text" className="input-field" placeholder="Enter title..." value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="input-group">
              <label>📄 Details</label>
              <textarea className="input-field" rows="4" placeholder="Type your announcement here..." value={details} onChange={(e) => setDetails(e.target.value)} required />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'SENDING...' : '📤 SEND FOR APPROVAL'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default TeacherAnnouncement;