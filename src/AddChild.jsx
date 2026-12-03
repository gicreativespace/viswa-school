import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import './App.css';

function AddChild({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [classId, setClassId] = useState('Class 1');
  const [roll, setRoll] = useState('');
  const [childName, setChildName] = useState('');
  const [dob, setDob] = useState('');
  const [relation, setRelation] = useState('Father');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDobChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 2);
    if (value.length > 2) formatted += '-' + value.slice(2, 4);
    if (value.length > 4) formatted += '-' + value.slice(4, 8);
    setDob(formatted);
  };

  // Step 1: క్లాస్ + రోల్ → పిల్లల పేరు తెచ్చుకోవడం
  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setChildName('');
    try {
      const classRef = doc(db, "classes", classId);
      const classSnap = await getDoc(classRef);
      if (!classSnap.exists()) {
        setError("Class data not found.");
        setLoading(false);
        return;
      }
      const students = classSnap.data().students || [];
      const formattedRoll = String(roll).padStart(2, '0');
      const student = students.find(s => s.roll === formattedRoll);
      if (student) {
        setChildName(student.name);
        setStep(2);
      } else {
        setError("Invalid Roll Number for this class.");
      }
    } catch (err) {
      console.error(err);
      setError("Error verifying roll number.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: DOB ధృవీకరణ
  const handleDobVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const classRef = doc(db, "classes", classId);
      const classSnap = await getDoc(classRef);
      const students = classSnap.data().students || [];
      const formattedRoll = String(roll).padStart(2, '0');
      const student = students.find(s => s.roll === formattedRoll);
      if (student.dob === dob) {
        setStep(3);
      } else {
        setError("Invalid Date of Birth.");
      }
    } catch (err) {
      setError("Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: సంబంధం మాత్రమే + పిల్లలను జోడించడం
  const handleAddChild = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const stored = JSON.parse(sessionStorage.getItem('loggedInParent'));
      const existingChildren = stored?.children || [];
      
      // తల్లిదండ్రుల పేరు sessionStorage నుండి తీసుకో
      const parentName = sessionStorage.getItem('parentName') || existingChildren[0]?.parentName || localStorage.getItem('parentName') || 'Parent';
      
      const exists = existingChildren.some(c => c.classId === classId && c.roll === String(roll).padStart(2, '0'));
      if (exists) {
        setError("This child is already added.");
        setLoading(false);
        return;
      }

      const newChild = { 
        classId, 
        roll: String(roll).padStart(2, '0'), 
        name: childName, 
        dob,
        relation,
        parentName
      };
      const updatedChildren = [...existingChildren, newChild];
      
      localStorage.setItem('parentChildren', JSON.stringify(updatedChildren));
      sessionStorage.setItem('loggedInParent', JSON.stringify({
        children: updatedChildren,
        activeChildIndex: 0
      }));

      navigate('/parent-dashboard');
    } catch (err) {
      console.error(err);
      setError("Failed to add child. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>ADD CHILD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/parent-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content login-main">
        <div className="premium-card login-card">
          <div className="login-icon">➕</div>
          <h2>Add Another Child</h2>
          
          {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontWeight: 'bold' }}>{error}</p>}

          {step === 1 && (
            <form onSubmit={handleSearch} className="w-100">
              <p className="login-subtitle">Enter child class and roll number</p>
              <div className="input-group">
                <label>🏫 Select Class</label>
                <select className="input-field" value={classId} onChange={(e) => setClassId(e.target.value)}>
                  {Object.keys(schoolData).map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>🔢 Roll Number</label>
                <input type="text" className="input-field" placeholder="e.g. 12" value={roll} onChange={(e) => setRoll(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'CHECKING...' : 'SEARCH'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleDobVerify} className="w-100">
              <div className="input-group" style={{ background: 'rgba(74, 144, 226, 0.1)', padding: '15px', borderRadius: '10px', textAlign: 'center', marginBottom: '20px' }}>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Child Name Found:</p>
                <h3 style={{ margin: '5px 0 0 0', color: 'var(--brand-blue)' }}>{childName}</h3>
              </div>
              <div className="input-group">
                <label>🎂 Verify Date of Birth</label>
                <input type="text" className="input-field" placeholder="DD-MM-YYYY" value={dob} onChange={handleDobChange} required maxLength="10" />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'VERIFYING...' : 'VERIFY'}
              </button>
              <p onClick={() => setStep(1)} style={{ marginTop: '15px', color: 'var(--brand-blue)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}>
                ← Change Roll Number
              </p>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleAddChild} className="w-100">
              <p className="login-subtitle">Select relation</p>
              
              <div className="input-group">
                <label>🔗 Relation</label>
                <select className="input-field" value={relation} onChange={(e) => setRelation(e.target.value)}>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Guardian">Guardian</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'ADDING...' : 'ADD CHILD'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default AddChild;