import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from './firebase';
import './App.css';

function SuperAdminLogin({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/super-admin-dashboard');
    } catch (err) {
      setError("Invalid email or password!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>SUPER ADMIN LOGIN</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content login-main">
        <div className="login-card">
          <div className="login-icon">🔐</div>
          <h2>Super Admin</h2>
          <p className="login-subtitle">Secure Login Access</p>

          {error && <p style={{ color: 'var(--danger)', marginBottom: '15px', fontSize: '0.9rem', fontWeight: '600' }}>{error}</p>}

          <form onSubmit={handleLogin} className="w-100">
            <div className="input-group">
              <label>📧 Email Address</label>
              <input type="email" className="input-field" placeholder="admin@sriviswa.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>🔑 Password</label>
              <input type="password" className="input-field" placeholder="**********" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'LOGGING IN...' : 'LOGIN'}</button>
          </form>
        </div>
      </main>
    </div>
  );
}
export default SuperAdminLogin;