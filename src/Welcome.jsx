import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Welcome({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const portal = localStorage.getItem('selectedPortal') || 'School';
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      setDeferredPrompt(null);
    } else {
      alert('To install: Click browser menu (⋮) → "Install app" or "Add to Home screen".');
    }
  };

  const handleContinue = () => {
    if (portal === 'School') {
      navigate('/school-dashboard');
    } else {
      navigate('/parent-login');
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>{portal.toUpperCase()} PORTAL</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <main className="main-content welcome-main">
        <div className="premium-card welcome-card">
          <span className="premium-icon">
            {portal === 'School' ? '🏫' : '👨‍👩‍👧'}
          </span>
          <h2>Welcome to {portal}</h2>
          <p className="welcome-note">"Education is the most powerful weapon to change the world."</p>
          
          <button className="continue-btn" onClick={handleContinue}>
            CONTINUE
          </button>

          {/* ఇన్‌స్టాల్ బటన్ - ఎప్పుడూ కనిపిస్తుంది */}
          <button 
            onClick={handleInstallClick}
            style={{
              background: 'linear-gradient(135deg, #4A90E2 0%, #1E3A8A 100%)',
              color: 'white',
              border: 'none',
              padding: '12px 25px',
              borderRadius: '25px',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              cursor: 'pointer',
              marginTop: '15px',
              boxShadow: '0 6px 20px rgba(74, 144, 226, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              justifyContent: 'center'
            }}
          >
            📲 Install App
          </button>
        </div>

        <div className="switch-container">
          <button 
            className="switch-btn" 
            onClick={() => {
              localStorage.removeItem('selectedPortal');
              navigate('/');
            }}
          >
            🔄 Switch your selection
          </button>
        </div>
      </main>
    </div>
  );
}

export default Welcome;