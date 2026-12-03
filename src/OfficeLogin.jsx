import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from './firebase';
import { signInAnonymously } from "firebase/auth";
import { auth } from './firebase';
import './App.css';

function OfficeLogin({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [timer, setTimer] = useState(60);
  const [loggedInUserDocId, setLoggedInUserDocId] = useState(null);
  const [userData, setUserData] = useState(null);
  const [hasPinSetBefore, setHasPinSetBefore] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isLocked && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else if (timer === 0) {
      setIsLocked(false);
      setTimer(60);
      setAttempts(0);
    }
    return () => clearInterval(interval);
  }, [isLocked, timer]);

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("phone", "==", phone));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        setError("Phone number not found!");
        setLoading(false);
        return;
      }
      let matchedData = null;
      let matchedDocId = null;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.role === 'office') {
          matchedData = data;
          matchedDocId = doc.id;
        }
      });
      if (!matchedData) {
        setError("No Office Staff account found with this phone number.");
        setLoading(false);
        return;
      }
      setUserData(matchedData);
      setLoggedInUserDocId(matchedDocId);
      setHasPinSetBefore(matchedData.hasSetPin === true);
      setStep(2);
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    if (isLocked) return;
    setError('');
    setLoading(true);
    try {
      if (hasPinSetBefore) {
        if (Number(pin) === userData.newPin) {
          await signInAnonymously(auth);
          sessionStorage.setItem('loggedInUser', JSON.stringify(userData));
          navigate('/office-dashboard');
        } else {
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);
          setError("Invalid 4-digit PIN!");
          if (newAttempts >= 5) setIsLocked(true);
        }
      } else {
        if (Number(pin) === userData.pin) {
          setIsFirstTime(true);
        } else {
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);
          setError("Invalid Master PIN!");
          if (newAttempts >= 5) setIsLocked(true);
        }
      }
    } catch (err) {
      setError("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSetNewPin = async (e) => {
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
    setLoading(true);
    try {
      await updateDoc(doc(db, "users", loggedInUserDocId), {
        newPin: Number(newPin),
        hasSetPin: true
      });
      await signInAnonymously(auth);
      const updatedUser = { ...userData, newPin: Number(newPin), hasSetPin: true };
      sessionStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
      navigate('/office-dashboard');
    } catch (err) {
      setError("Failed to set new PIN.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>OFFICE STAFF LOGIN</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/school-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content login-main">
        <div className="premium-card login-card">
          {step === 1 && !isFirstTime && (
            <>
              <div className="login-icon">🏢</div>
              <h2>Office Staff Login</h2>
              <p className="login-subtitle">Enter your phone number</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontWeight: 'bold' }}>{error}</p>}
              <form onSubmit={handlePhoneSubmit} className="w-100">
                <div className="input-group">
                  <label>📱 Phone Number</label>
                  <input type="tel" className="input-field" placeholder="9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={10} />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'CHECKING...' : 'NEXT'}</button>
              </form>
            </>
          )}

          {step === 2 && !isFirstTime && (
            <>
              <div className="login-icon">🔑</div>
              <h2>Enter PIN</h2>
              <p className="login-subtitle">{hasPinSetBefore ? 'Enter your 4-digit PIN' : 'Enter Master PIN'}</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontWeight: 'bold' }}>{error}</p>}
              <form onSubmit={handlePinSubmit} className="w-100">
                <div className="input-group">
                  <label>🔑 {hasPinSetBefore ? '4-Digit PIN' : 'Master PIN'}</label>
                  <input type="password" className="input-field" placeholder={hasPinSetBefore ? "****" : "******"} value={pin} onChange={(e) => setPin(e.target.value)} maxLength={hasPinSetBefore ? 4 : 6} required disabled={isLocked} autoFocus />
                </div>
                {isLocked && <p style={{ color: 'var(--danger)', fontWeight: 'bold', textAlign: 'center', marginBottom: '10px' }}>Locked for {timer}s</p>}
                <button type="submit" className="btn-primary" disabled={loading || isLocked}>{loading ? 'LOGGING IN...' : 'LOGIN'}</button>
              </form>
              <p onClick={() => setStep(1)} style={{ marginTop: '15px', color: 'var(--brand-blue)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}>← Change Phone Number</p>
            </>
          )}

          {isFirstTime && (
            <>
              <div className="login-icon">🔐</div>
              <h2>Set New PIN</h2>
              <p className="login-subtitle">Create a new 4-digit secure PIN</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontWeight: 'bold' }}>{error}</p>}
              <form onSubmit={handleSetNewPin} className="w-100">
                <div className="input-group">
                  <label>🔑 New 4-Digit PIN</label>
                  <input type="password" className="input-field" placeholder="****" maxLength="4" value={newPin} onChange={(e) => setNewPin(e.target.value)} required />
                </div>
                <div className="input-group">
                  <label>🔑 Confirm New PIN</label>
                  <input type="password" className="input-field" placeholder="****" maxLength="4" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} required />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>SET PIN & CONTINUE</button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default OfficeLogin;