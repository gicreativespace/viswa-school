import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function MySubmissions({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));
  
  // యూజర్ రోల్ బట్టి డీఫాల్ట్ ట్యాబ్ మారుతుంది
  const getDefaultTab = () => {
    if (user?.role === 'principal' || user?.role === 'vice-principal') return 'notices';
    if (user?.role === 'incharge') return 'ediary';
    return 'notices';
  };

  const [activeTab, setActiveTab] = useState(getDefaultTab());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let collectionName = '';
        let queryField = '';
        
        if (activeTab === 'ediary') { collectionName = 'ediary'; queryField = 'incharge'; }
        else if (activeTab === 'attendance') { collectionName = 'attendance'; queryField = 'incharge'; } 
        else if (activeTab === 'notices') { collectionName = 'notices'; queryField = 'sentBy'; }
        else if (activeTab === 'leaves') { collectionName = 'leaves'; queryField = 'name'; } // ప్రిన్సిపాల్ లీవ్స్ కోసం

        const q = query(collection(db, collectionName), where(queryField, "==", user.name));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        data.sort((a, b) => new Date(b.createdAt?.seconds * 1000) - new Date(a.createdAt?.seconds * 1000));
        setItems(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [activeTab, user]);

  // ట్యాబ్స్ ని రోల్ ప్రకారం చూపించడం
  const showEDiaryTab = user?.role === 'incharge';
  const showAttendanceTab = user?.role === 'incharge';
  const showNoticesTab = ['incharge', 'teacher', 'office', 'principal', 'vice-principal'].includes(user?.role);
  const showLeavesTab = ['incharge', 'teacher', 'office', 'principal', 'vice-principal'].includes(user?.role);

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>MY SUBMISSIONS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          
          {/* ట్యాబ్స్ (రోల్ ప్రకారం) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
            {showEDiaryTab && <button onClick={() => setActiveTab('ediary')} className={activeTab === 'ediary' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1, padding: '8px' }}>📖 e-Diary</button>}
            {showAttendanceTab && <button onClick={() => setActiveTab('attendance')} className={activeTab === 'attendance' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1, padding: '8px' }}>📊 Attendance</button>}
            {showNoticesTab && <button onClick={() => setActiveTab('notices')} className={activeTab === 'notices' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1, padding: '8px' }}>📢 Notices</button>}
            {showLeavesTab && <button onClick={() => setActiveTab('leaves')} className={activeTab === 'leaves' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1, padding: '8px' }}>🏖️ Leaves</button>}
          </div>

          {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : items.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No submissions found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
              {items.map((item) => (
                <div key={item.id} style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>
                      {activeTab === 'notices' ? item.title : activeTab === 'leaves' ? `${item.leaveType} (${item.date})` : item.classId}
                    </h4>
                    <span style={{ 
                      color: item.status === 'approved' ? 'var(--brand-green)' : item.status === 'pending' ? '#F59E0B' : 'var(--danger)', 
                      fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' 
                    }}>
                      {item.status === 'approved' ? '🟢 Approved' : item.status === 'pending' ? '🟡 Pending' : '🔴 Rejected'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {activeTab === 'leaves' ? `Reason: ${item.reason}` : `Date: ${item.date || item.updatedAt?.toDate().toLocaleDateString()}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MySubmissions;