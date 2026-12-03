import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function Attendance({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  const [classStatus, setClassStatus] = useState([]);
  const [selectedClass, setSelectedClass] = useState(''); 
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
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
          const attDocId = `${cls}_${currentMonth}`;
          const attRef = doc(db, "attendance", attDocId);
          const attSnap = await getDoc(attRef);
          let isDone = false;
          if (attSnap.exists()) {
            const data = attSnap.data();
            if (data.records && data.records[todayDate]) isDone = true;
          }
          statusData.push({ className: cls, isDone });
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
  }, [user, todayDate, currentMonth]);

  const handleClassClick = async (className) => {
    setSelectedClass(className);
    setLoading(true);
    setMessage('');
    try {
      const classRef = doc(db, "classes", className);
      const classSnap = await getDoc(classRef);
      if (classSnap.exists()) {
        const classData = classSnap.data();
        setStudents(classData.students);
        const defaultAttendance = {};
        classData.students.forEach(s => defaultAttendance[s.roll] = 'P');
        const attendanceDocId = `${className}_${currentMonth}`;
        const attendanceRef = doc(db, "attendance", attendanceDocId);
        const attendanceSnap = await getDoc(attendanceRef);
        if (attendanceSnap.exists()) {
          const data = attendanceSnap.data();
          if (data.records && data.records[todayDate]) {
            setAttendance(data.records[todayDate]);
          } else {
            setAttendance(defaultAttendance);
          }
        } else {
          setAttendance(defaultAttendance);
        }
      }
    } catch (err) {
      setMessage("Error loading students.");
    } finally {
      setLoading(false);
    }
  };

  const handleMark = (roll, status) => {
    setAttendance(prev => ({ ...prev, [roll]: status }));
  };

  const handleSave = async () => {
    if (!selectedClass) return;
    setLoading(true);
    setMessage('');

    try {
      // Firestore నుండి autoApprove తెచ్చుకో
      const settingsRef = doc(db, "settings", "appSettings");
      const settingsSnap = await getDoc(settingsRef);
      const isAutoApprove = settingsSnap.exists() ? (settingsSnap.data().autoApprove || false) : false;
      const initialStatus = isAutoApprove ? 'approved' : 'pending';

      const attendanceDocId = `${selectedClass}_${currentMonth}`;
      const attendanceRef = doc(db, "attendance", attendanceDocId);
      
      const docSnap = await getDoc(attendanceRef);
      let existingRecords = {};
      if (docSnap.exists()) existingRecords = docSnap.data().records || {};

      const leavesQuery = query(
        collection(db, "leaves"),
        where("classId", "==", selectedClass),
        where("date", "==", todayDate),
        where("type", "==", "student"),
        where("status", "==", "approved")
      );
      const leavesSnapshot = await getDocs(leavesQuery);
      const updatedAttendance = { ...attendance };
      leavesSnapshot.forEach((doc) => {
        const leave = doc.data();
        updatedAttendance[leave.roll] = 'L';
      });

      existingRecords[todayDate] = updatedAttendance;

      await setDoc(attendanceRef, {
        classId: selectedClass,
        month: currentMonth,
        records: existingRecords,
        status: initialStatus,
        updatedAt: new Date()
      }, { merge: true });

      setMessage("Attendance Saved Successfully! 🎉");
      const updatedStatus = classStatus.map(c => c.className === selectedClass ? { ...c, isDone: true } : c);
      setClassStatus(updatedStatus);
      setTimeout(() => { setMessage(''); setSelectedClass(''); }, 1500);
    } catch (err) {
      setMessage("Error saving attendance.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>{selectedClass ? `ATTENDANCE - ${selectedClass}` : 'ATTENDANCE'}</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => selectedClass ? setSelectedClass('') : navigate('/incharge-dashboard')}>←</button>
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
                  <div key={index} onClick={() => handleClassClick(item.className)} style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-light)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: '0 0 10px 0' }}>🏫 {item.className}</h4>
                    <span style={{ color: item.isDone ? 'var(--brand-green)' : '#F59E0B', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '15px' }}>
                      {item.isDone ? '🟢 Done' : '🟡 Pending'}
                    </span>
                    <button className="btn-primary" style={{ padding: '8px 15px', fontSize: '0.85rem' }}>
                      {item.isDone ? 'Open' : 'Take'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
            <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '10px' }}>{selectedClass} - Mark Attendance</h2>
            <p className="welcome-note" style={{ marginBottom: '20px' }}>Date: {todayDate}</p>
            {loading ? <p style={{ textAlign: 'center' }}>Loading students...</p> : (
              <>
                <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
                  {students.map((student) => (
                    <div key={student.roll} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-color)', padding: '10px 15px', borderRadius: '10px', marginBottom: '10px', border: '1px solid var(--border-light)' }}>
                      <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '0.95rem' }}>{student.roll}. {student.name}</h4>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button onClick={() => handleMark(student.roll, 'P')} style={{ background: attendance[student.roll] === 'P' ? 'var(--brand-green)' : 'transparent', border: '1px solid var(--brand-green)', color: attendance[student.roll] === 'P' ? 'white' : 'var(--brand-green)', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>P</button>
                        <button onClick={() => handleMark(student.roll, 'A')} style={{ background: attendance[student.roll] === 'A' ? 'var(--danger)' : 'transparent', border: '1px solid var(--danger)', color: attendance[student.roll] === 'A' ? 'white' : 'var(--danger)', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>A</button>
                        <button onClick={() => handleMark(student.roll, 'L')} style={{ background: attendance[student.roll] === 'L' ? '#F59E0B' : 'transparent', border: '1px solid #F59E0B', color: attendance[student.roll] === 'L' ? 'white' : '#F59E0B', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>L</button>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn-primary" onClick={handleSave} disabled={loading}>
                  {loading ? 'SAVING...' : '💾 SAVE ATTENDANCE'}
                </button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Attendance;