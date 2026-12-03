import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function CreateClassroom({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [className, setClassName] = useState('Class 1');
  const [strength, setStrength] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const [createdClasses, setCreatedClasses] = useState([]);

  useEffect(() => {
    fetchCreatedClasses();
  }, []);

  const fetchCreatedClasses = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "classes"));
      const classes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCreatedClasses(classes);
    } catch (err) {
      console.error("Error fetching classes:", err);
    }
  };

  const handleGenerate = () => {
    const num = parseInt(strength);
    if (!num || num <= 0 || num > 100) {
      setMessage("Please enter a valid strength (1-100).");
      return;
    }
    setMessage('');
    const newStudents = Array.from({ length: num }, (_, i) => ({
      roll: String(i + 1).padStart(2, '0'),
      name: '',
      dob: ''
    }));
    setStudents(newStudents);
  };

  const handleStrengthChangeDuringEdit = (newStrength) => {
    const num = parseInt(newStrength);
    if (!num || num <= 0) return;
    setStrength(num);

    setStudents(prevStudents => {
      let updated = [...prevStudents];
      if (num > updated.length) {
        for (let i = updated.length; i < num; i++) {
          updated.push({
            roll: String(i + 1).padStart(2, '0'),
            name: '',
            dob: ''
          });
        }
      } else if (num < updated.length) {
        updated = updated.slice(0, num);
      }
      return updated;
    });
  };

  const handleStudentChange = (index, field, value) => {
    const updated = [...students];
    if (field === 'dob') {
      let val = value.replace(/[^0-9]/g, '');
      if (val.length > 8) val = val.slice(0, 8);
      let formatted = '';
      if (val.length > 0) formatted += val.slice(0, 2);
      if (val.length > 2) formatted += '-' + val.slice(2, 4);
      if (val.length > 4) formatted += '-' + val.slice(4, 8);
      updated[index][field] = formatted;
    } else {
      updated[index][field] = value;
    }
    setStudents(updated);
  };

  const handleDeleteStudent = (index) => {
    const updated = students.filter((_, i) => i !== index);
    const renumbered = updated.map((s, i) => ({ ...s, roll: String(i + 1).padStart(2, '0') }));
    setStudents(renumbered);
    setStrength(renumbered.length);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const isComplete = students.every(s => s.name.trim() !== '' && s.dob.length === 10);
    if (!isComplete) {
      setMessage("Please fill all student names and complete DOBs (DD-MM-YYYY).");
      setLoading(false);
      return;
    }

    try {
      const docRef = doc(db, "classes", className);
      await setDoc(docRef, {
        className,
        strength: students.length,
        students,
        updatedAt: new Date()
      });

      setMessage(isEditing ? "Classroom Updated Successfully! ✅" : "Classroom Saved Successfully! 🎉");
      setIsEditing(false);
      fetchCreatedClasses();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Error saving classroom. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadClass = async (selectedClass) => {
    setLoading(true);
    setMessage('');
    try {
      const docRef = doc(db, "classes", selectedClass);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setClassName(data.className);
        setStrength(data.strength);
        setStudents(data.students);
        setIsEditing(true);
        setMessage(`Loaded ${data.className} for editing.`);
        window.scrollTo(0, 0); 
      }
    } catch (err) {
      setMessage("Error loading data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>CREATE / EDIT CLASSROOM</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/incharge-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        
        {/* హెడర్ లో Close బటన్ తో కూడిన కార్డ్ */}
        <div className="premium-card" style={{ maxWidth: '600px', width: '100%', marginBottom: '30px', position: 'relative' }}>
          
          {/* Close Button (కుడివైపు పైన) */}
          <button 
            onClick={() => navigate('/incharge-dashboard')} 
            style={{ 
              position: 'absolute', top: '15px', right: '15px', 
              background: 'transparent', border: 'none', color: 'var(--text-muted)', 
              fontSize: '1.2rem', cursor: 'pointer', transition: '0.3s' 
            }}
            onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger)'}
            onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            ✖
          </button>

          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px', paddingRight: '30px' }}>
            {isEditing ? 'Edit Classroom' : 'Create / Update Classroom'}
          </h2>
          
          {message && <p style={{ color: message.includes('Success') || message.includes('Loaded') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}

          {/* Class & Strength Inputs */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Select Class</label>
              <select className="input-field" value={className} onChange={(e) => { setClassName(e.target.value); setIsEditing(false); setStudents([]); setStrength(''); }}>
                {[1,2,3,4,5,6,7,8,9,10].map(num => (
                  <option key={num} value={`Class ${num}`}>Class {num}</option>
                ))}
              </select>
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Enter Strength</label>
              <input 
                type="number" 
                className="input-field" 
                placeholder="e.g. 40" 
                value={strength} 
                onChange={(e) => {
                  if (isEditing) {
                    handleStrengthChangeDuringEdit(e.target.value);
                  } else {
                    setStrength(e.target.value);
                  }
                }} 
              />
            </div>
          </div>

          {/* Generate Button (ఇప్పుడు పూర్తి వెడల్పులో కింద ఉంది) */}
          {!isEditing && (
            <button 
              type="button" 
              className="btn-primary" 
              style={{ width: '100%', marginBottom: '20px' }} 
              onClick={handleGenerate} 
              disabled={isEditing}
            >
              Generate Roll Numbers
            </button>
          )}

          {students.length > 0 && (
            <form onSubmit={handleSave}>
              <div style={{ maxHeight: '350px', overflowY: 'auto', marginBottom: '20px', paddingRight: '5px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr 1fr 40px', gap: '10px', marginBottom: '10px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Roll</span>
                  <span>Student Name</span>
                  <span>DOB (DD-MM-YYYY)</span>
                  <span></span>
                </div>
                {students.map((student, index) => (
                  <div key={student.roll} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 1fr 40px', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{student.roll}</span>
                    <input type="text" className="input-field" placeholder="Name" value={student.name} onChange={(e) => handleStudentChange(index, 'name', e.target.value)} required />
                    <input type="text" className="input-field" placeholder="DD-MM-YYYY" maxLength="10" value={student.dob} onChange={(e) => handleStudentChange(index, 'dob', e.target.value)} required />
                    
                    <button type="button" onClick={() => handleDeleteStudent(index)} style={{ background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '8px', height: '40px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>
                      ✖
                    </button>
                  </div>
                ))}
              </div>
              
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'SAVING...' : (isEditing ? 'UPDATE CLASSROOM' : 'SAVE CLASSROOM')}
              </button>
            </form>
          )}
        </div>

        <div className="premium-card" style={{ maxWidth: '600px', width: '100%' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '15px', color: 'var(--text-main)' }}>Created Classrooms</h3>
          
          {createdClasses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No classrooms created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {createdClasses.map((cls) => (
                <div 
                  key={cls.id} 
                  onClick={() => handleLoadClass(cls.className)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)', cursor: 'pointer', transition: '0.3s' }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--brand-blue)'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-light)'}
                >
                  <div style={{ textAlign: 'left' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0 }}>{cls.className}</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Strength: {cls.strength} Students</p>
                  </div>
                  <span style={{ color: 'var(--brand-blue)', fontWeight: 'bold', fontSize: '0.9rem' }}>Edit →</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default CreateClassroom;