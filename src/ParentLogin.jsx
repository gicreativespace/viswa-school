import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from './firebase';
import { signInAnonymously } from "firebase/auth";
import { auth } from './firebase';
import { schoolData } from './classData';
import './App.css';

function ParentLogin({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [classId, setClassId] = useState('Class 1');
  const [roll, setRoll] = useState('');
  const [childName, setChildName] = useState('');
  const [dob, setDob] = useState('');
  const [relation, setRelation] = useState('Father');
  const [parentName, setParentName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [savedPin, setSavedPin] = useState(null);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  useEffect(() => {
    const storedPin = localStorage.getItem('parentPin');
    const storedClass = localStorage.getItem('parentClass');
    const storedRoll = localStorage.getItem('parentRoll');
    if (storedPin && storedClass && storedRoll) {
      setSavedPin(storedPin);
      setClassId(storedClass);
      setRoll(storedRoll);
      setStep(4);
    }
  }, []);

  const handleVerifyRoll = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setChildName('');
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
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

  const handleSetPin = async (e) => {
    e.preventDefault();
    setError('');
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      setError("PIN must be exactly 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setError("PINs do not match!");
      return;
    }
    if (!parentName.trim()) {
      setError("Please enter parent name.");
      return;
    }
    setLoading(true);
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      localStorage.setItem('parentPin', newPin);
      localStorage.setItem('parentClass', classId);
      localStorage.setItem('parentRoll', roll);
      localStorage.setItem('parentName', parentName);
      sessionStorage.setItem('parentName', parentName); // ← కొత్త లైన్
      const childData = { 
        classId, 
        roll: String(roll).padStart(2, '0'), 
        name: childName, 
        dob,
        relation,
        parentName
      };
      localStorage.setItem('parentChildren', JSON.stringify([childData]));
      sessionStorage.setItem('loggedInParent', JSON.stringify({ children: [childData], activeChildIndex: 0 }));
      navigate('/parent-dashboard');
    } catch (err) {
      setError("Failed to set PIN. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePinLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (newPin === savedPin) {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
        const storedChildren = JSON.parse(localStorage.getItem('parentChildren')) || [];
        const classRef = doc(db, "classes", classId);
        const classSnap = await getDoc(classRef);
        const students = classSnap.data().students || [];
        const formattedRoll = String(roll).padStart(2, '0');
        const student = students.find(s => s.roll === formattedRoll);
        const storedChild = storedChildren.find(c => c.classId === classId && c.roll === formattedRoll);
        const childData = storedChild || { 
          classId, 
          roll: formattedRoll, 
          name: student.name, 
          dob: student.dob,
          relation: 'Father',
          parentName: 'Parent'
        };
        const allChildren = storedChildren.length > 0 ? storedChildren : [childData];
        sessionStorage.setItem('loggedInParent', JSON.stringify({ children: allChildren, activeChildIndex: 0 }));
        navigate('/parent-dashboard');
      } else {
        setError("Invalid PIN!");
      }
    } catch (err) {
      setError("Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPin = () => {
    localStorage.removeItem('parentPin');
    localStorage.removeItem('parentClass');
    localStorage.removeItem('parentRoll');
    localStorage.removeItem('parentName');
    localStorage.removeItem('parentChildren');
    sessionStorage.removeItem('parentName'); // ← కొత్త లైన్
    setSavedPin(null);
    setStep(1);
  };

  const handleDobChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 2);
    if (value.length > 2) formatted += '-' + value.slice(2, 4);
    if (value.length > 4) formatted += '-' + value.slice(4, 8);
    setDob(formatted);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>PARENT PORTAL</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/welcome')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content login-main">
        <div className="premium-card login-card">
          <div className="login-icon">👨‍👩‍👧</div>
          <h2>Parent Login</h2>
          
          {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontWeight: 'bold' }}>{error}</p>}

          {step === 1 && (
            <form onSubmit={handleVerifyRoll} className="w-100">
              <p className="login-subtitle">Link your child to continue</p>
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
                {loading ? 'CHECKING...' : 'NEXT'}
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
            <form onSubmit={handleSetPin} className="w-100">
              <p className="login-subtitle">Create a 4-digit PIN for quick login</p>
              
              <div className="input-group">
                <label>🔗 Relation</label>
                <select className="input-field" value={relation} onChange={(e) => setRelation(e.target.value)}>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Guardian">Guardian</option>
                </select>
              </div>

              <div className="input-group">
                <label>👤 Parent Name</label>
                <input type="text" className="input-field" placeholder="Enter parent name" value={parentName} onChange={(e) => setParentName(e.target.value)} required />
              </div>

              <div className="input-group">
                <label>🔑 New 4-Digit PIN</label>
                <input type="password" className="input-field" placeholder="****" maxLength="4" value={newPin} onChange={(e) => setNewPin(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>🔑 Confirm PIN</label>
                <input type="password" className="input-field" placeholder="****" maxLength="4" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'SETTING...' : 'SET PIN & LOGIN'}
              </button>
            </form>
          )}

          {step === 4 && (
            <form onSubmit={handlePinLogin} className="w-100">
              <p className="login-subtitle">Enter your 4-digit PIN to login</p>
              <div className="input-group">
                <label>🔑 PIN</label>
                <input type="password" className="input-field" placeholder="****" maxLength="4" value={newPin} onChange={(e) => setNewPin(e.target.value)} required autoFocus />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
              <p onClick={handleForgotPin} style={{ marginTop: '15px', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
                Forgot PIN?
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default ParentLogin;