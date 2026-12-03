import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import html2canvas from 'html2canvas';
import './App.css';

function ParentEDiary({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [parentData] = useState(() => {
    const data = JSON.parse(sessionStorage.getItem('loggedInParent'));
    return data || { children: [], activeChildIndex: 0 };
  });
  
  const activeChild = parentData.children[parentData.activeChildIndex] || parentData.children[0];

  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiary, setSelectedDiary] = useState(null);

  const posterRef = useRef(null);

  useEffect(() => {
    const fetchDiaries = async () => {
      if (!activeChild) return;
      try {
        const q = query(
          collection(db, "ediary"), 
          where("classId", "==", activeChild.classId),
          where("status", "==", "approved")
        );
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        data.sort((a, b) => new Date(b.updatedAt?.seconds * 1000) - new Date(a.updatedAt?.seconds * 1000));
        setDiaries(data);

        // చివరిసారి చూసిన సమయాన్ని అప్‌డేట్ చేయండి
        localStorage.setItem('lastSeenParentDiaryTime', Date.now().toString());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDiaries();
  }, [activeChild]);

  const handleCreatePoster = (item) => {
    setSelectedDiary(item);
    setTimeout(async () => {
      if (posterRef.current) {
        try {
          const canvas = await html2canvas(posterRef.current, { scale: 2, backgroundColor: '#ffffff' });
          const image = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = image;
          link.download = `${item.classId}_${item.date}_Diary.png`;
          link.click();
          setSelectedDiary(null);
        } catch (err) {
          console.error(err);
        }
      }
    }, 500);
  };

  if (!activeChild) return null;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>CHILD e-DIARY</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/parent-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '5px' }}>{activeChild.name}'s e-Diary</h2>
          <p className="welcome-note" style={{ marginBottom: '20px' }}>{activeChild.classId} - Roll {activeChild.roll}</p>

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : diaries.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No approved diaries found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {diaries.map((item) => (
                <div key={item.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>{item.classId}</h4>
                    <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '0.8rem' }}>🟢 Approved</span>
                  </div>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date: {item.date}</p>

                  <div style={{ background: 'var(--card-bg)', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '0.85rem' }}>
                    {Object.entries(item.subjects || {}).map(([sub, note]) => note && (
                      <p key={sub} style={{ margin: '2px 0' }}><strong>{sub}:</strong> {note}</p>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleCreatePoster(item)} style={{ flex: 1, background: 'var(--brand-blue)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>🖼️ Poster</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedDiary && (
        <div style={{ position: 'fixed', top: '-9999px', left: '-9999px' }}>
          <div ref={posterRef} style={{ width: '800px', padding: '40px', background: '#ffffff', fontFamily: 'Poppins, sans-serif', border: '8px solid #F5B041', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '2px solid #F5B041', paddingBottom: '15px', marginBottom: '20px' }}>
              <img src="/logo.png" alt="Logo" style={{ width: '100px' }} />
              <div>
                <h1 style={{ margin: 0, color: '#228B22', fontSize: '28px', fontWeight: 'bold' }}>SRI VISWA SCHOOL</h1>
                <h2 style={{ margin: '5px 0', color: '#0F2540', fontSize: '22px' }}>e-Diary Report</h2>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#FFF8E1', padding: '20px', borderRadius: '10px', marginBottom: '30px', border: '1px solid #F5B041' }}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>DATE</p>
                <h3 style={{ margin: '5px 0', color: '#0F2540', fontSize: '20px' }}>{selectedDiary.date.split('-').reverse().join('/')}</h3>
              </div>
              <div style={{ width: '1px', background: '#F5B041' }}></div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>CLASS</p>
                <h3 style={{ margin: '5px 0', color: '#0F2540', fontSize: '20px' }}>{selectedDiary.classId}</h3>
              </div>
            </div>
            <div style={{ minHeight: '300px' }}>
              {Object.entries(selectedDiary.subjects || {}).map(([sub, note], index) => note && (
                <div key={sub} style={{ display: 'flex', borderBottom: '1px dashed #ccc', padding: '15px 0' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #0F2540', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: '15px' }}>{index + 1}</div>
                  <div style={{ width: '150px', borderLeft: '3px solid #F5B041', paddingLeft: '10px' }}><h4 style={{ margin: 0, color: '#0F2540' }}>{sub}</h4></div>
                  <div style={{ flex: 1 }}><p style={{ margin: 0, color: '#444' }}>{note}</p></div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '50px' }}>
              <div style={{ textAlign: 'center', border: '2px solid #F5B041', borderRadius: '50%', padding: '20px', width: '120px', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h4 style={{ margin: 0, color: '#0F2540', fontSize: '14px' }}>PRINCIPAL</h4>
                <p style={{ margin: 0, color: '#666', fontSize: '12px' }}>Approved</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ParentEDiary;