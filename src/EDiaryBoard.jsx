import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import './App.css';

function EDiaryBoard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiaries = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, "ediary"), 
          where("classId", "==", selectedClass),
          where("status", "==", "approved")
        );
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        data.sort((a, b) => new Date(b.updatedAt?.seconds * 1000) - new Date(a.updatedAt?.seconds * 1000));
        setDiaries(data);

        // చివరిసారి చూసిన సమయాన్ని అప్‌డేట్ చేయండి
        localStorage.setItem('lastSeenDiaryTime', Date.now().toString());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDiaries();
  }, [selectedClass]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>e-DIARY BOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '15px' }}>Approved e-Diaries</h2>

          <div className="input-group">
            <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {Object.keys(schoolData).map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : diaries.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No approved diaries for this class.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {diaries.map((item) => (
                <div key={item.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>📖 {item.classId}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.date}</span>
                  </div>
                  <div style={{ background: 'var(--card-bg)', padding: '10px', borderRadius: '8px', marginBottom: '10px', fontSize: '0.85rem' }}>
                    {Object.entries(item.subjects || {}).map(([sub, note]) => note && (
                      <p key={sub} style={{ margin: '2px 0' }}><strong>{sub}:</strong> {note}</p>
                    ))}
                  </div>
                  <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '0.8rem' }}>✅ Approved by Principal</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default EDiaryBoard;