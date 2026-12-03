import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function OfficeFees({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [selectedRoute, setSelectedRoute] = useState('None');

  const feeData = {
    'Class 1': { admission: 5000, school: 12000, books: 2000, uniform: 1500 },
    'Class 2': { admission: 5000, school: 12000, books: 2000, uniform: 1500 },
    'Class 3': { admission: 5000, school: 13000, books: 2500, uniform: 1500 },
    'Class 4': { admission: 5000, school: 13000, books: 2500, uniform: 1500 },
    'Class 5': { admission: 5000, school: 14000, books: 3000, uniform: 1500 },
    'Class 6': { admission: 6000, school: 15000, books: 3500, uniform: 1800 },
    'Class 7': { admission: 6000, school: 15000, books: 3500, uniform: 1800 },
    'Class 8': { admission: 6000, school: 16000, books: 4000, uniform: 1800 },
    'Class 9': { admission: 7000, school: 18000, books: 4500, uniform: 2000 },
    'Class 10': { admission: 7000, school: 18000, books: 4500, uniform: 2000 },
  };

  const busRoutes = {
    'None': 0,
    'Route 1 (Palakollu)': 6000,
    'Route 2 (Bhimavaram)': 7000,
    'Route 3 (Narsapur)': 6500,
    'Route 4 (Veeravasaram)': 7500,
    'Route 5 (Undi)': 8000,
    'Route 6 (Akividu)': 8500,
    'Route 7 (Tanuku)': 9000,
    'Route 8 (Attili)': 7000,
    'Route 9 (Penugonda)': 8000,
  };

  const currentFees = feeData[selectedClass] || feeData['Class 1'];
  const busFee = busRoutes[selectedRoute] || 0;
  const totalFees = currentFees.admission + currentFees.school + currentFees.books + currentFees.uniform + busFee;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>FEES DETAILS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button> {/* ← మార్చబడింది */}
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Fees Calculator</h2>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Select Class</label>
              <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {Object.keys(feeData).map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
            <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Select Bus Route</label>
              <select className="input-field" value={selectedRoute} onChange={(e) => setSelectedRoute(e.target.value)}>
                {Object.keys(busRoutes).map(route => (
                  <option key={route} value={route}>{route}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-color)', padding: '12px 15px', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Admission Fee (New)</span>
              <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>₹ {currentFees.admission}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-color)', padding: '12px 15px', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>School Fee (Yearly)</span>
              <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>₹ {currentFees.school}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-color)', padding: '12px 15px', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Books Fee</span>
              <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>₹ {currentFees.books}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-color)', padding: '12px 15px', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Uniform Fee</span>
              <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>₹ {currentFees.uniform}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(74, 144, 226, 0.1)', padding: '12px 15px', borderRadius: '10px', border: '1px dashed var(--brand-blue)' }}>
              <span style={{ color: 'var(--brand-blue)', fontWeight: 'bold' }}>Bus Fee ({selectedRoute})</span>
              <span style={{ color: 'var(--brand-blue)', fontWeight: 'bold' }}>₹ {busFee}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--brand-blue)', color: 'white', padding: '15px', borderRadius: '10px', marginTop: '10px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Total Fees</span>
              <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>₹ {totalFees}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OfficeFees;