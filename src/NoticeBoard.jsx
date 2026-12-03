import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import html2canvas from 'html2canvas';
import './App.css';

function NoticeBoard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posterItem, setPosterItem] = useState(null);
  const posterRef = useRef(null);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const q = query(collection(db, "notices"), where("status", "==", "approved"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        data.sort((a, b) => new Date(b.createdAt?.seconds * 1000) - new Date(a.createdAt?.seconds * 1000));
        setNotices(data);

        // చివరిసారి చూసిన సమయాన్ని అప్‌డేట్ చేయండి
        localStorage.setItem('lastSeenNoticeTime', Date.now().toString());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  const handleShareWhatsApp = (notice) => {
    let text = `*SRI VISWA SCHOOL*\n📍 Palakollu, Andhra Pradesh\n━━━━━━━━━━━━━━━━━━\n\n`;
    text += `*📢 ${notice.title}*\n`;
    text += `📅 *Date:* ${notice.date}\n`;
    text += `📌 *For:* ${notice.target === 'Class' ? notice.classId : notice.target}\n\n`;
    text += `${notice.details}\n\n`;
    text += `━━━━━━━━━━━━━━━━━━\n`;
    text += `_Sri Viswa Connect_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleCreatePoster = (notice) => {
    setPosterItem(notice);
    setTimeout(async () => {
      if (posterRef.current) {
        try {
          const canvas = await html2canvas(posterRef.current, { scale: 2, backgroundColor: '#ffffff' });
          const image = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = image;
          link.download = `Notice_${notice.title}_${notice.date}.png`;
          link.click();
          setPosterItem(null);
        } catch (err) {
          console.error("Poster Error:", err);
        }
      }
    }, 500);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>NOTICE BOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '15px' }}>Approved Notices</h2>

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : notices.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No notices found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {notices.map((notice) => (
                <div key={notice.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>📢 {notice.title}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{notice.date}</span>
                  </div>
                  <p style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{notice.details}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <span style={{ color: 'var(--brand-blue)', fontWeight: 'bold', fontSize: '0.8rem' }}>
                      For: {notice.target === 'Class' ? notice.classId : notice.target}
                    </span>
                    <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '0.8rem' }}>✅ Approved</span>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleShareWhatsApp(notice)} style={{ flex: 1, background: '#25D366', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' }}>📱 WhatsApp</button>
                    <button onClick={() => handleCreatePoster(notice)} style={{ flex: 1, background: 'var(--brand-blue)', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' }}>🖼️ Poster</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {posterItem && (
        <div style={{ position: 'fixed', top: '-9999px', left: '-9999px' }}>
          <div ref={posterRef} style={{ width: '800px', padding: '40px', background: '#ffffff', fontFamily: 'Poppins, sans-serif', border: '8px solid #F5B041', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '2px solid #F5B041', paddingBottom: '15px', marginBottom: '20px' }}>
              <img src="/logo.png" alt="Logo" style={{ width: '100px' }} />
              <div>
                <h1 style={{ margin: 0, color: '#228B22', fontSize: '28px', fontWeight: 'bold' }}>SRI VISWA SCHOOL</h1>
                <p style={{ margin: '5px 0', color: '#666', fontSize: '16px' }}>PALAKOLLU • ANDHRA PRADESH</p>
              </div>
            </div>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <h2 style={{ margin: 0, color: '#0F2540', fontSize: '32px', textTransform: 'uppercase' }}>NOTICE</h2>
              <div style={{ width: '150px', height: '3px', background: '#F5B041', margin: '10px auto' }}></div>
            </div>
            <div style={{ minHeight: '300px' }}>
              <h3 style={{ color: '#1C2A4A', fontSize: '24px', marginBottom: '10px' }}>{posterItem.title}</h3>
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
                Date: {posterItem.date} | For: {posterItem.target === 'Class' ? posterItem.classId : posterItem.target}
              </p>
              <p style={{ color: '#444', fontSize: '18px', lineHeight: '1.6' }}>{posterItem.details}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '50px' }}>
              <div style={{ textAlign: 'center', border: '2px solid #F5B041', borderRadius: '50%', padding: '20px', width: '120px', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h4 style={{ margin: 0, color: '#0F2540', fontSize: '14px' }}>PRINCIPAL</h4>
                <p style={{ margin: 0, color: '#666', fontSize: '12px' }}>Approved</p>
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '10px' }}>
              <p style={{ margin: 0, color: '#228B22', fontWeight: 'bold' }}>Sri Viswa EM School • Palakollu</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NoticeBoard;