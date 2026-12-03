import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Home({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [remember, setRemember] = useState(false);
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

  const handleSelect = (portal) => {
    localStorage.setItem('selectedPortal', portal);
    navigate('/welcome');
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>SRI VISWA CONNECT</h1>
        </div>
        <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
      </header>
      
      <main className="main-content home-content">
        <h2 className="page-title">Welcome</h2>
        <p className="welcome-note">"Empowering education through digital excellence."</p>
        
        <div className="tiles-container">
          <div className="tile blue-tile" onClick={() => handleSelect('School')}>
            <span className="icon">🏫</span>
            <h3>School Portal</h3>
          </div>
          <div className="tile green-tile" onClick={() => handleSelect('Parent')}>
            <span className="icon">👨‍👩‍👧</span>
            <h3>Parent Portal</h3>
          </div>
        </div>

        {/* ఇన్‌స్టాల్ బటన్ - Home పేజీలో కూడా */}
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
            marginTop: '25px',
            boxShadow: '0 6px 20px rgba(74, 144, 226, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            maxWidth: '300px',
            justifyContent: 'center'
          }}
        >
          📲 Install App
        </button>

        <div className="switch-container">
          <label className="switch">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span className="slider round"></span>
          </label>
          <span className="switch-text">Remember my choice</span>
        </div>
      </main>
    </div>
  );
}

export default Home;