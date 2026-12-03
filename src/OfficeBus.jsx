import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function OfficeBus({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [selectedRoute, setSelectedRoute] = useState('Route 1');

  const busData = {
    'Route 1': { 
      area: 'Palakollu Town', 
      driver: 'Raju', 
      phone: '9876543210',
      schoolReachTime: '8:15 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Bus Stand', time: '7:15 AM' },
        { name: 'Gandhi Bomma Center', time: '7:25 AM' },
        { name: 'Market Road', time: '7:35 AM' },
        { name: 'Ramalayam', time: '7:45 AM' },
      ],
      dropStops: [
        { name: 'Ramalayam', time: '4:15 PM' },
        { name: 'Market Road', time: '4:25 PM' },
        { name: 'Gandhi Bomma Center', time: '4:35 PM' },
        { name: 'Bus Stand', time: '4:45 PM' },
      ]
    },
    'Route 2': { 
      area: 'Bhimavaram Road', 
      driver: 'Suresh', 
      phone: '9876543211',
      schoolReachTime: '8:10 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Bhimavaram Junction', time: '6:45 AM' },
        { name: 'Railway Station', time: '6:55 AM' },
        { name: 'Gollavanitippa', time: '7:10 AM' },
        { name: 'Srungavruksham', time: '7:25 AM' },
      ],
      dropStops: [
        { name: 'Srungavruksham', time: '4:05 PM' },
        { name: 'Gollavanitippa', time: '4:20 PM' },
        { name: 'Railway Station', time: '4:35 PM' },
        { name: 'Bhimavaram Junction', time: '4:45 PM' },
      ]
    },
    'Route 3': { 
      area: 'Narsapur Road', 
      driver: 'Kiran', 
      phone: '9876543212',
      schoolReachTime: '8:15 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Narsapur Center', time: '6:50 AM' },
        { name: 'Rustumbada', time: '7:05 AM' },
        { name: 'Mogaltur', time: '7:20 AM' },
        { name: 'Lankalakoderu', time: '7:35 AM' },
      ],
      dropStops: [
        { name: 'Lankalakoderu', time: '4:10 PM' },
        { name: 'Mogaltur', time: '4:25 PM' },
        { name: 'Rustumbada', time: '4:40 PM' },
        { name: 'Narsapur Center', time: '4:55 PM' },
      ]
    },
    'Route 4': { 
      area: 'Veeravasaram', 
      driver: 'Ramesh', 
      phone: '9876543213',
      schoolReachTime: '8:20 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Veeravasaram Center', time: '6:55 AM' },
        { name: 'Navabpalem', time: '7:10 AM' },
        { name: 'Kopparru', time: '7:25 AM' },
        { name: 'Jinnuru', time: '7:40 AM' },
      ],
      dropStops: [
        { name: 'Jinnuru', time: '4:15 PM' },
        { name: 'Kopparru', time: '4:30 PM' },
        { name: 'Navabpalem', time: '4:45 PM' },
        { name: 'Veeravasaram Center', time: '5:00 PM' },
      ]
    },
    'Route 5': { 
      area: 'Undi', 
      driver: 'Srinu', 
      phone: '9876543214',
      schoolReachTime: '8:20 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Undi Center', time: '7:00 AM' },
        { name: 'Bhimavaram Road', time: '7:15 AM' },
        { name: 'Kalla', time: '7:30 AM' },
        { name: 'Palakollu', time: '7:45 AM' },
      ],
      dropStops: [
        { name: 'Palakollu', time: '4:15 PM' },
        { name: 'Kalla', time: '4:30 PM' },
        { name: 'Bhimavaram Road', time: '4:45 PM' },
        { name: 'Undi Center', time: '5:00 PM' },
      ]
    },
    'Route 6': { 
      area: 'Akividu', 
      driver: 'Naidu', 
      phone: '9876543215',
      schoolReachTime: '8:25 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Akividu Center', time: '6:50 AM' },
        { name: 'Kalla', time: '7:10 AM' },
        { name: 'Duvva', time: '7:25 AM' },
        { name: 'Bhimavaram', time: '7:40 AM' },
      ],
      dropStops: [
        { name: 'Bhimavaram', time: '4:10 PM' },
        { name: 'Duvva', time: '4:25 PM' },
        { name: 'Kalla', time: '4:40 PM' },
        { name: 'Akividu Center', time: '5:00 PM' },
      ]
    },
    'Route 7': { 
      area: 'Tanuku', 
      driver: 'Vijay', 
      phone: '9876543216',
      schoolReachTime: '8:20 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Tanuku Center', time: '6:45 AM' },
        { name: 'Tetali', time: '7:00 AM' },
        { name: 'Chivatam', time: '7:15 AM' },
        { name: 'Attili', time: '7:30 AM' },
      ],
      dropStops: [
        { name: 'Attili', time: '4:15 PM' },
        { name: 'Chivatam', time: '4:30 PM' },
        { name: 'Tetali', time: '4:45 PM' },
        { name: 'Tanuku Center', time: '5:00 PM' },
      ]
    },
    'Route 8': { 
      area: 'Attili', 
      driver: 'Prasad', 
      phone: '9876543217',
      schoolReachTime: '8:15 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Attili Center', time: '7:00 AM' },
        { name: 'Aravalli', time: '7:15 AM' },
        { name: 'Chivatam', time: '7:30 AM' },
        { name: 'Mamuduru', time: '7:45 AM' },
      ],
      dropStops: [
        { name: 'Mamuduru', time: '4:15 PM' },
        { name: 'Chivatam', time: '4:30 PM' },
        { name: 'Aravalli', time: '4:45 PM' },
        { name: 'Attili Center', time: '5:00 PM' },
      ]
    },
    'Route 9': { 
      area: 'Penugonda', 
      driver: 'Kumar', 
      phone: '9876543218',
      schoolReachTime: '8:20 AM',
      schoolStartTime: '8:30 AM',
      schoolEndTime: '4:00 PM',
      pickupStops: [
        { name: 'Penugonda Center', time: '6:55 AM' },
        { name: 'Kothapeta', time: '7:10 AM' },
        { name: 'Pamaru', time: '7:25 AM' },
        { name: 'Palakollu', time: '7:40 AM' },
      ],
      dropStops: [
        { name: 'Palakollu', time: '4:15 PM' },
        { name: 'Pamaru', time: '4:30 PM' },
        { name: 'Kothapeta', time: '4:45 PM' },
        { name: 'Penugonda Center', time: '5:00 PM' },
      ]
    },
  };

  const currentRoute = busData[selectedRoute];

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>BUS ROUTE DETAILS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate(-1)}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '500px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Select Bus Route</h2>

          <div className="input-group">
            <label>Choose Route</label>
            <select className="input-field" value={selectedRoute} onChange={(e) => setSelectedRoute(e.target.value)}>
              {Object.keys(busData).map(route => (
                <option key={route} value={route}>{route} - {busData[route].area}</option>
              ))}
            </select>
          </div>

          <div style={{ background: 'var(--bg-color)', padding: '20px', borderRadius: '15px', border: '1px solid var(--border-light)' }}>
            
            <div style={{ background: 'var(--brand-blue)', color: 'white', padding: '10px', borderRadius: '10px', textAlign: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0 }}>🏫 School Timings: {currentRoute.schoolStartTime} - {currentRoute.schoolEndTime}</h4>
            </div>

            <h3 style={{ color: 'var(--brand-blue)', marginBottom: '15px', textAlign: 'center' }}>
              {selectedRoute} ({currentRoute.area})
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px dashed var(--border-light)' }}>
              <div style={{ width: '45px', height: '45px', background: 'var(--brand-blue)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem' }}>
                👨‍✈️
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>Driver Name</p>
                <h4 style={{ color: 'var(--text-main)', margin: '2px 0 0 0' }}>{currentRoute.driver}</h4>
                <a href={`tel:${currentRoute.phone}`} style={{ color: 'var(--brand-blue)', fontSize: '0.85rem', textDecoration: 'none' }}>📞 {currentRoute.phone}</a>
              </div>
            </div>

            <h4 style={{ color: 'var(--brand-green)', marginBottom: '15px' }}>🌅 Morning Pickup</h4>
            <div style={{ position: 'relative', paddingLeft: '20px', marginBottom: '25px' }}>
              <div style={{ position: 'absolute', left: '4px', top: '10px', bottom: '10px', width: '2px', background: 'var(--brand-green)', opacity: 0.3 }}></div>

              {currentRoute.pickupStops.map((stop, index) => (
                <div key={index} style={{ position: 'relative', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '-20px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--text-muted)' }}></div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{stop.name}</span>
                  <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '0.95rem' }}>{stop.time}</span>
                </div>
              ))}

              <div style={{ position: 'relative', marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '-23px', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--brand-green)', border: '3px solid white', boxShadow: '0 0 0 2px var(--brand-green)' }}></div>
                <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '1rem' }}>🏫 School Reach</span>
                <span style={{ color: 'var(--brand-green)', fontWeight: 'bold', fontSize: '1rem' }}>{currentRoute.schoolReachTime}</span>
              </div>
            </div>

            <h4 style={{ color: '#F59E0B', marginBottom: '15px' }}>🌇 Evening Drop</h4>
            <div style={{ position: 'relative', paddingLeft: '20px', marginBottom: '10px' }}>
              <div style={{ position: 'absolute', left: '4px', top: '10px', bottom: '10px', width: '2px', background: '#F59E0B', opacity: 0.3 }}></div>

              <div style={{ position: 'relative', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '-23px', width: '16px', height: '16px', borderRadius: '50%', background: '#F59E0B', border: '3px solid white', boxShadow: '0 0 0 2px #F59E0B' }}></div>
                <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '1rem' }}>🏫 School Ends</span>
                <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '1rem' }}>{currentRoute.schoolEndTime}</span>
              </div>

              {currentRoute.dropStops.map((stop, index) => (
                <div key={index} style={{ position: 'relative', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '-20px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--text-muted)' }}></div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{stop.name}</span>
                  <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '0.95rem' }}>{stop.time}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default OfficeBus;