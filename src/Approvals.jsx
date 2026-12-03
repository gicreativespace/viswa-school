import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from './firebase';
import html2canvas from 'html2canvas';
import './App.css';

function Approvals({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ediary');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const posterRef = useRef(null);
  const [posterItem, setPosterItem] = useState(null);

  const fetchPending = async (type) => {
    setLoading(true);
    try {
      const collectionName = type === 'ediary' ? 'ediary' : 'attendance';
      const q = query(collection(db, collectionName), where("status", "in", ["pending", "approved"]));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // తేదీ ప్రకారం సార్ట్ చేయడం (కొత్తవి పైన)
      data.sort((a, b) => new Date(b.updatedAt?.seconds * 1000) - new Date(a.updatedAt?.seconds * 1000));
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending(activeTab);
  }, [activeTab]);

  const handleAction = async (id, newStatus) => {
    setMessage('');
    try {
      const collectionName = activeTab === 'ediary' ? 'ediary' : 'attendance';
      await updateDoc(doc(db, collectionName, id), {
        status: newStatus,
        approvedBy: 'Principal',
        approvedAt: new Date()
      });
      setMessage(`Successfully ${newStatus}! ✅`);
      fetchPending(activeTab);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage("Error updating status.");
    }
  };

  // ప్రొఫెషనల్ WhatsApp మెసేజ్ ఫార్మాట్
  const handleShareWhatsApp = (item) => {
    const formattedDate = item.date.split('-').reverse().join('/'); // DD/MM/YYYY
    
    let text = `*SRI VISWA SCHOOL*\n`;
    text += `📍 Palakollu, Andhra Pradesh\n`;
    text += `━━━━━━━━━━━━━━━━━━\n\n`;
    text += `*${activeTab === 'ediary' ? 'E-DIARY REPORT' : 'ATTENDANCE REPORT'}*\n`;
    text += `📅 *Date:* ${formattedDate}\n`;
    text += `🏫 *Class:* ${item.classId}\n`;
    text += `👨‍🏫 *Teacher:* ${item.incharge || 'Class Teacher'}\n\n`;
    text += `━━━━━━━━━━━━━━━━━━\n\n`;

    if (activeTab === 'ediary') {
      Object.entries(item.subjects || {}).forEach(([sub, note], index) => {
        if (note) text += `*${index + 1}. ${sub}:*\n${note}\n\n`;
      });
    } else {
      text += `Attendance records have been successfully updated and approved for today.\n\n`;
    }

    text += `━━━━━━━━━━━━━━━━━━\n`;
    text += `✅ *Approved by Principal*\n`;
    text += `_Sri Viswa Connect - Digital School_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // PNG పోస్టర్ క్రియేట్ చేయడం (మీరు పంపిన డిజైన్ ప్రకారం)
  const handleCreatePoster = (item) => {
    setPosterItem(item);
    setTimeout(async () => {
      if (posterRef.current) {
        try {
          const canvas = await html2canvas(posterRef.current, { scale: 2, backgroundColor: '#ffffff' });
          const image = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = image;
          link.download = `${item.classId}_${item.date}_Poster.png`;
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
          <h1>APPROVALS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/principal-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Approvals</h2>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={() => setActiveTab('ediary')} className={activeTab === 'ediary' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1 }}>📖 e-Diary</button>
            <button onClick={() => setActiveTab('attendance')} className={activeTab === 'attendance' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1 }}>📊 Attendance</button>
          </div>

          {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : items.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No requests found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {items.map((item) => (
                <div key={item.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div>
                      <h4 style={{ margin: 0, color: 'var(--text-main)' }}>{item.classId}</h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date: {item.date}</p>
                    </div>
                    <span style={{ 
                      color: item.status === 'approved' ? 'var(--brand-green)' : '#F59E0B', 
                      fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' 
                    }}>
                      {item.status === 'approved' ? '🟢 Approved' : '🟡 Pending'}
                    </span>
                  </div>

                  <div style={{ background: 'var(--card-bg)', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {activeTab === 'ediary' ? (
                      Object.entries(item.subjects || {}).map(([sub, note]) => note && (
                        <p key={sub} style={{ margin: '2px 0' }}><strong>{sub}:</strong> {note}</p>
                      ))
                    ) : (
                      <p style={{ margin: 0 }}>Attendance records for {item.classId}</p>
                    )}
                  </div>

                  {item.status === 'pending' ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => handleAction(item.id, 'approved')} style={{ flex: 1, background: 'var(--brand-green)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>✅ Approve</button>
                      <button onClick={() => handleAction(item.id, 'rejected')} style={{ flex: 1, background: 'var(--danger)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>❌ Reject</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => handleShareWhatsApp(item)} style={{ flex: 1, background: '#25D366', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>📱 WhatsApp</button>
                      <button onClick={() => handleCreatePoster(item)} style={{ flex: 1, background: 'var(--brand-blue)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>🖼️ Poster</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ప్రొఫెషనల్ PNG పోస్టర్ టెంప్లేట్ (మీరు పంపిన ఇమేజ్ లాగా) */}
      {posterItem && (
        <div style={{ position: 'fixed', top: '-9999px', left: '-9999px' }}>
          <div ref={posterRef} style={{ width: '800px', padding: '40px', background: '#ffffff', fontFamily: 'Poppins, sans-serif', border: '8px solid #F5B041', boxSizing: 'border-box' }}>
            
            {/* హెడర్ */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '2px solid #F5B041', paddingBottom: '15px', marginBottom: '20px' }}>
              <img src="/logo.png" alt="Logo" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
              <div>
                <h1 style={{ margin: 0, color: '#228B22', fontSize: '28px', fontWeight: 'bold' }}>SRI VISWA SCHOOL</h1>
                <h2 style={{ margin: '5px 0', color: '#0F2540', fontSize: '22px' }}>E-Diary & Announcement</h2>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>PALAKOLLU • ANDHRA PRADESH</p>
              </div>
            </div>

            {/* టైటిల్ */}
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <h2 style={{ margin: 0, color: '#0F2540', fontSize: '32px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                {activeTab === 'ediary' ? 'E-DIARY REPORT' : 'ATTENDANCE REPORT'}
              </h2>
              <div style={{ width: '200px', height: '3px', background: '#F5B041', margin: '10px auto' }}></div>
            </div>

            {/* వివరాలు (Date, Class, Teacher) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#FFF8E1', padding: '20px', borderRadius: '10px', marginBottom: '30px', border: '1px solid #F5B041' }}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>DATE</p>
                <h3 style={{ margin: '5px 0', color: '#0F2540', fontSize: '20px' }}>{posterItem.date.split('-').reverse().join('/')}</h3>
              </div>
              <div style={{ width: '1px', background: '#F5B041' }}></div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>CLASS</p>
                <h3 style={{ margin: '5px 0', color: '#0F2540', fontSize: '20px' }}>{posterItem.classId}</h3>
              </div>
              <div style={{ width: '1px', background: '#F5B041' }}></div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>CLASS TEACHER</p>
                <h3 style={{ margin: '5px 0', color: '#0F2540', fontSize: '20px' }}>{posterItem.incharge || 'N/A'}</h3>
              </div>
            </div>

            {/* మెయిన్ కంటెంట్ (సబ్జెక్టులు) */}
            <div style={{ minHeight: '300px' }}>
              {activeTab === 'ediary' ? (
                Object.entries(posterItem.subjects || {}).map(([sub, note], index) => note && (
                  <div key={sub} style={{ display: 'flex', alignItems: 'flex-start', borderBottom: '1px dashed #ccc', padding: '15px 0' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #0F2540', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#0F2540', marginRight: '15px' }}>
                      {index + 1}
                    </div>
                    <div style={{ width: '150px', borderLeft: '3px solid #F5B041', paddingLeft: '10px' }}>
                      <h4 style={{ margin: 0, color: '#0F2540', fontSize: '18px' }}>{sub}</h4>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, color: '#444', fontSize: '16px' }}>{note}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ color: '#444', fontSize: '18px', textAlign: 'center', marginTop: '50px' }}>
                  Attendance successfully recorded for {posterItem.classId}.
                </p>
              )}
            </div>

            {/* ఫుటర్ (సంతకాలు) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '50px' }}>
              <div>
                <div style={{ width: '150px', height: '1px', background: '#333', marginBottom: '5px' }}></div>
                <h4 style={{ margin: 0, color: '#0F2540' }}>CLASS TEACHER</h4>
                <p style={{ margin: 0, color: '#666' }}>{posterItem.incharge || 'N/A'}</p>
              </div>
              <div style={{ textAlign: 'center', border: '2px solid #F5B041', borderRadius: '50%', padding: '20px', width: '120px', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h4 style={{ margin: 0, color: '#0F2540', fontSize: '14px' }}>PRINCIPAL</h4>
                <p style={{ margin: 0, color: '#666', fontSize: '12px' }}>Approved</p>
              </div>
            </div>

            {/* వెబ్‌సైట్ లింక్ */}
            <div style={{ textAlign: 'center', marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '10px' }}>
              <p style={{ margin: 0, color: '#228B22', fontWeight: 'bold' }}>Sri Viswa EM School • Palakollu • Andhra Pradesh</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Approvals;