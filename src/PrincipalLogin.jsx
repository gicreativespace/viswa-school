import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from './firebase';
import { signInAnonymously } from "firebase/auth";
import { auth } from './firebase';
import './App.css';

function PrincipalLogin({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedRole = location.state?.selectedRole || 'principal';

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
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
        if (data.role === selectedRole) {
          matchedData = data;
          matchedDocId = doc.id;
        }
      });
      if (!matchedData) {
        setError(`No ${selectedRole === 'principal' ? 'Principal' : 'Vice Principal'} account found.`);
        setLoading(false);
        return;
      }
      setUserData(matchedData);
      setLoggedInUserDocId(matchedDocId);
      setHasPinSetBefore(matchedData.hasSetPin === true);
      setStep(2);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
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
          if (selectedRole === 'vice-principal') {
            navigate('/vice-principal-dashboard');
          } else {
            navigate('/principal-dashboard');
          }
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
      console.error(err);
      setError("Login failed. Please try again.");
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
      if (selectedRole === 'vice-principal') {
        navigate('/vice-principal-dashboard');
      } else {
        navigate('/principal-dashboard');
      }
    } catch (err) {
      setError("Failed to set new PIN. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("phone", "==", phone));
      const querySnapshot = await getDocs(q);
      let matchedData = null;
      let matchedDocId = null;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.role === selectedRole) {
          matchedData = data;
          matchedDocId = doc.id;
        }
      });
      if (!matchedData) {
        setError("Account not found!");
        setLoading(false);
        return;
      }
      if (Number(pin) === matchedData.pin) {
        setIsFirstTime(true);
        setIsResetMode(false);
        setLoggedInUserDocId(matchedDocId);
        setUserData(matchedData);
      } else {
        setError("Invalid Master PIN!");
      }
    } catch (err) {
      setError("Error resetting PIN.");
    } finally {
      setLoading(false);
    }
  };

  const renderAttemptDots = () => {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '15px' }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            width: '10px', height: '10px', borderRadius: '50%',
            backgroundColor: i < attempts ? 'var(--danger)' : 'var(--border-light)',
            transition: 'background-color 0.3s'
          }} />
        ))}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>{selectedRole === 'principal' ? 'PRINCIPAL LOGIN' : 'VICE PRINCIPAL LOGIN'}</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/school-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content login-main">
        <div className="premium-card login-card">
          {step === 1 && !isFirstTime && !isResetMode && (
            <>
              <div className="login-icon">{selectedRole === 'principal' ? '👨‍💼' : '🧑‍💼'}</div>
              <h2>{selectedRole === 'principal' ? 'Principal Login' : 'Vice Principal Login'}</h2>
              <p className="login-subtitle">Enter your phone number</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold' }}>{error}</p>}
              <form onSubmit={handlePhoneSubmit} className="w-100">
                <div className="input-group">
                  <label>📱 Phone Number</label>
                  <input type="tel" className="input-field" placeholder="9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={10} />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'CHECKING...' : 'NEXT'}
                </button>
              </form>
            </>
          )}

          {step === 2 && !isFirstTime && !isResetMode && (
            <>
              <div className="login-icon">🔑</div>
              <h2>Enter PIN</h2>
              <p className="login-subtitle">
                {hasPinSetBefore ? 'Enter your 4-digit PIN' : 'Enter Master PIN (First time)'}
              </p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold' }}>{error}</p>}
              {attempts > 0 && !isLocked && renderAttemptDots()}
              <form onSubmit={handlePinSubmit} className="w-100">
                <div className="input-group">
                  <label>🔑 {hasPinSetBefore ? '4-Digit PIN' : 'Master PIN'}</label>
                  <input type="password" className="input-field" placeholder={hasPinSetBefore ? "****" : "******"} value={pin} onChange={(e) => setPin(e.target.value)} maxLength={hasPinSetBefore ? 4 : 6} required disabled={isLocked} autoFocus />
                </div>
                {isLocked && <p style={{ color: 'var(--danger)', fontWeight: 'bold', textAlign: 'center', marginBottom: '10px' }}>Locked for {timer}s</p>}
                <button type="submit" className="btn-primary" disabled={loading || isLocked}>{loading ? 'LOGGING IN...' : 'LOGIN'}</button>
              </form>
              <p onClick={() => setStep(1)} style={{ marginTop: '15px', color: 'var(--brand-blue)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', textDecoration: 'underline' }}>
                ← Change Phone Number
              </p>
              <p onClick={() => setIsResetMode(true)} style={{ marginTop: '10px', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
                Forgot PIN? Reset Here
              </p>
            </>
          )}

          {isResetMode && !isFirstTime && (
            <>
              <div className="login-icon">🛡️</div>
              <h2>Reset PIN</h2>
              <p className="login-subtitle">Enter Master PIN to Reset</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold' }}>{error}</p>}
              <form onSubmit={handleResetPin} className="w-100">
                <div className="input-group">
                  <label>📱 Phone Number</label>
                  <input type="tel" className="input-field" placeholder="9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={10} />
                </div>
                <div className="input-group">
                  <label>🔑 Master PIN</label>
                  <input type="password" className="input-field" placeholder="******" value={pin} onChange={(e) => setPin(e.target.value)} required maxLength={6} />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>VERIFY & RESET</button>
              </form>
              <p onClick={() => setIsResetMode(false)} style={{ marginTop: '20px', color: 'var(--brand-blue)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', textDecoration: 'underline' }}>
                Back to Login
              </p>
            </>
          )}

          {isFirstTime && (
            <>
              <div className="login-icon">🔐</div>
              <h2>Set New PIN</h2>
              <p className="login-subtitle">Create a new 4-digit secure PIN</p>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold' }}>{error}</p>}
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

export default PrincipalLogin;