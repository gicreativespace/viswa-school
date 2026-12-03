import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import html2canvas from 'html2canvas';
import './App.css';

function CreateNotice({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const targets = ['School', 'Class', 'Office', 'Teachers', 'Incharges'];
  
  const [target, setTarget] = useState('School');
  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // నోటీసు పంపిన తర్వాత చూపించడానికి
  const [sentNotice, setSentNotice] = useState(null);
  const posterRef = useRef(null);

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  const todayDate = `${dd}-${mm}-${yyyy}`;

  const handleSendNotice = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!title || !details) {
      setMessage("Please fill all fields.");
      setLoading(false);
      return;
    }

    try {
      const newNoticeData = {
        title,
        details,
        target, 
        classId: target === 'Class' ? selectedClass : null,
        date: todayDate,
        sentBy: user.name,
        role: user.role,
        status: 'approved', 
        createdAt: new Date()
      };

      await addDoc(collection(db, "notices"), newNoticeData);

      setMessage("Notice Sent Successfully! 🎉");
      
      // ఫారమ్ ని దాచి, షేర్ ఆప్షన్స్ చూపించడం
      setSentNotice(newNoticeData); 
      setTitle('');
      setDetails('');
    } catch (err) {
      console.error(err);
      setMessage("Error sending notice.");
    } finally {
      setLoading(false);
    }
  };

  // WhatsApp షేర్
  const handleShareWhatsApp = () => {
    let text = `*SRI VISWA SCHOOL*\n📍 Palakollu, Andhra Pradesh\n━━━━━━━━━━━━━━━━━━\n\n`;
    text += `*📢 ${sentNotice.title}*\n`;
    text += `📅 *Date:* ${sentNotice.date}\n`;
    text += `📌 *For:* ${sentNotice.target === 'Class' ? sentNotice.classId : sentNotice.target}\n\n`;
    text += `${sentNotice.details}\n\n`;
    text += `━━━━━━━━━━━━━━━━━━\n`;
    text += `_Sri Viswa Connect_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // PNG పోస్టర్ క్రియేట్ చేయడం
  const handleCreatePoster = () => {
    setTimeout(async () => {
      if (posterRef.current) {
        try {
          const canvas = await html2canvas(posterRef.current, { scale: 2, backgroundColor: '#ffffff' });
          const image = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = image;
          link.download = `Notice_${sentNotice.title}_${sentNotice.date}.png`;
          link.click();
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
          <h1>CREATE NOTICE</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/principal-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          
          {!sentNotice ? (
            // నోటీస్ ఫారమ్
            <>
              <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Send Notice</h2>
              {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

              <form onSubmit={handleSendNotice}>
                <div className="input-group">
                  <label>Send To</label>
                  <select className="input-field" value={target} onChange={(e) => setTarget(e.target.value)}>
                    {targets.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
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
                  <input type="text" className="input-field" placeholder="Enter notice title..." value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>

                <div className="input-group">
                  <label>📄 Details</label>
                  <textarea className="input-field" rows="4" placeholder="Type your announcement here..." value={details} onChange={(e) => setDetails(e.target.value)} required />
                </div>

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'SENDING...' : '📤 SEND NOTICE'}
                </button>
              </form>
            </>
          ) : (
            // పంపిన తర్వాత చూపించే వ్యూ
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '15px' }}>✅</div>
              <h2 style={{ color: 'var(--brand-green)', marginBottom: '10px' }}>Notice Sent!</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Your notice has been published successfully.</p>
              
              <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                <button onClick={handleShareWhatsApp} className="btn-primary" style={{ background: '#25D366' }}>
                  📱 Share to WhatsApp
                </button>
                <button onClick={handleCreatePoster} className="btn-primary" style={{ background: 'var(--brand-blue)' }}>
                  🖼️ Create Poster
                </button>
                <button onClick={() => navigate('/principal-dashboard')} className="btn-quick" style={{ width: '100%', marginTop: '10px' }}>
                  ← Back to Dashboard
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* హిడెన్ పోస్టర్ టెంప్లేట్ */}
      {sentNotice && (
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
              <h3 style={{ color: '#1C2A4A', fontSize: '24px', marginBottom: '10px' }}>{sentNotice.title}</h3>
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
                Date: {sentNotice.date} | For: {sentNotice.target === 'Class' ? sentNotice.classId : sentNotice.target}
              </p>
              <p style={{ color: '#444', fontSize: '18px', lineHeight: '1.6' }}>{sentNotice.details}</p>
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

export default CreateNotice;