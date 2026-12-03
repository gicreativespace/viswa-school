import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import './App.css';

function EDiary({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [classStatus, setClassStatus] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  const todayDate = `${dd}-${mm}-${yyyy}`;
  const currentMonth = `${mm}-${yyyy}`;

  useEffect(() => {
    const fetchStatus = async () => {
      if (!user || !user.assignments) { setLoading(false); return; }

      try {
        const assignedClasses = user.assignments.map(a => a.class);
        const statusData = [];

        for (const cls of assignedClasses) {
          const diaryDocId = `${cls}_${todayDate}`;
          const diaryRef = doc(db, "ediary", diaryDocId);
          const diarySnap = await getDoc(diaryRef);
          
          let status = 'pending';
          let data = null;

          if (diarySnap.exists()) {
            data = diarySnap.data();
            status = data.status || 'pending';
          }

          statusData.push({ className: cls, status, data });
        }

        statusData.sort((a, b) => {
          const numA = parseInt(a.className.replace(/[^0-9]/g, '')) || 0;
          const numB = parseInt(b.className.replace(/[^0-9]/g, '')) || 0;
          return numA - numB;
        });

        setClassStatus(statusData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [user, todayDate]);

  const handleClassClick = (className, existingData) => {
    setSelectedClass(className);
    const clsSubjects = schoolData[className] || [];
    setSubjects(clsSubjects);
    
    const initialNotes = {};
    clsSubjects.forEach(sub => {
      initialNotes[sub] = existingData?.subjects?.[sub] || '';
    });
    setNotes(initialNotes);
  };

  const handleNoteChange = (sub, value) => {
    setNotes(prev => ({ ...prev, [sub]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');

    const filledSubjects = Object.keys(notes).filter(sub => notes[sub].trim() !== '');
    if (filledSubjects.length === 0) {
      setMessage("Please enter notes for at least one subject.");
      setLoading(false);
      return;
    }

    try {
      // Firestore నుండి autoApprove తెచ్చుకో
      const settingsRef = doc(db, "settings", "appSettings");
      const settingsSnap = await getDoc(settingsRef);
      const isAutoApprove = settingsSnap.exists() ? (settingsSnap.data().autoApprove || false) : false;
      const initialStatus = isAutoApprove ? 'approved' : 'pending';

      const diaryDocId = `${selectedClass}_${todayDate}`;
      const diaryRef = doc(db, "ediary", diaryDocId);
      
      await setDoc(diaryRef, {
        classId: selectedClass,
        date: todayDate,
        month: currentMonth,
        incharge: user.name,
        subjects: notes,
        status: initialStatus,
        updatedAt: new Date()
      });

      setMessage("e-Diary Saved Successfully! 🎉");
      
      const updatedStatus = classStatus.map(c => 
        c.className === selectedClass ? { ...c, status: initialStatus, data: { subjects: notes } } : c
      );
      setClassStatus(updatedStatus);

      setTimeout(() => { setMessage(''); setSelectedClass(''); }, 1500);
    } catch (err) {
      setMessage("Error sending diary.");
    } finally {
      setLoading(false);
    }
  };

  const handleShareWhatsApp = (item) => {
    const text = `*శ్రీ విశ్వ స్కూల్*\n${item.className} - e-Diary\nDate: ${todayDate}\n\n` + 
      Object.entries(item.data.subjects).map(([sub, note]) => `${sub}: ${note}`).join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleCreatePoster = () => {
    alert("Poster Creation (html2canvas) Coming Soon!");
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>{selectedClass ? `e-DIARY - ${selectedClass}` : 'e-DIARY'}</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => selectedClass ? setSelectedClass('') : navigate('/incharge-dashboard')}>
            ←
          </button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        {message && <p style={{ color: 'var(--brand-green)', fontWeight: 'bold', marginBottom: '15px' }}>{message}</p>}

        {!selectedClass ? (
          <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
            <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Select Class</h2>
            <p className="welcome-note" style={{ marginBottom: '20px' }}>Date: {todayDate}</p>

            {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : classStatus.length === 0 ? <p style={{ textAlign: 'center' }}>No classes assigned.</p> : (
              <div className="grid-container">
                {classStatus.map((item, index) => (
                  <div 
                    key={index} 
                    onClick={() => handleClassClick(item.className, item.data)}
                    style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-light)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <h4 style={{ color: 'var(--text-main)', margin: '0 0 10px 0' }}>🏫 {item.className}</h4>
                    <span style={{ 
                      color: item.status === 'approved' ? 'var(--brand-green)' : item.status === 'pending' ? '#F59E0B' : 'var(--text-muted)', 
                      fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '15px' 
                    }}>
                      {item.status === 'approved' ? '🟢 Approved' : item.status === 'pending' ? '🟡 Pending' : '⚪ Not Sent'}
                    </span>
                    <button className="btn-primary" style={{ padding: '8px 15px', fontSize: '0.85rem' }}>
                      {item.status === 'approved' ? 'View' : item.status === 'pending' ? 'Edit' : 'Write'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
            <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '10px' }}>{selectedClass} - e-Diary</h2>
            <p className="welcome-note" style={{ marginBottom: '20px' }}>Date: {todayDate}</p>

            {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> : (
              <>
                {classStatus.find(c => c.className === selectedClass)?.status === 'approved' && (
                  <div style={{ background: 'rgba(80, 184, 108, 0.1)', color: 'var(--brand-green)', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>
                    🟢 Approved by Principal
                  </div>
                )}
                {classStatus.find(c => c.className === selectedClass)?.status === 'pending' && (
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>
                    ✅ Today's Job Done! Waiting for Approval.
                  </div>
                )}

                <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px', paddingRight: '5px' }}>
                  {subjects.map(sub => (
                    <div key={sub} className="input-group">
                      <label style={{ fontSize: '0.9rem', color: 'var(--brand-blue)' }}>{sub}</label>
                      <textarea 
                        className="input-field" 
                        rows="2" 
                        placeholder={`Enter ${sub} notes...`}
                        value={notes[sub] || ''}
                        onChange={(e) => handleNoteChange(sub, e.target.value)}
                        style={{ resize: 'vertical' }}
                        disabled={classStatus.find(c => c.className === selectedClass)?.status === 'approved'}
                      />
                    </div>
                  ))}
                </div>

                {classStatus.find(c => c.className === selectedClass)?.status === 'approved' ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-primary" onClick={() => handleShareWhatsApp(classStatus.find(c => c.className === selectedClass))} style={{ background: '#25D366', flex: 1 }}>
                      📱 Share to WhatsApp
                    </button>
                    <button className="btn-primary" onClick={handleCreatePoster} style={{ background: 'var(--brand-blue)', flex: 1 }}>
                      🖼️ Create Poster
                    </button>
                  </div>
                ) : (
                  <button className="btn-primary" onClick={handleSave} disabled={loading}>
                    {loading ? 'SAVING...' : '📤 SAVE / SEND TO PRINCIPAL'}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default EDiary;