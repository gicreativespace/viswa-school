import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from './firebase';
import './App.css';

function SuperAdminDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const [view, setView] = useState('dashboard'); 
  
  // ఫారమ్ స్టేట్స్
  const [name, setName] = useState('');
  const [gender, setGender] = useState('male');
  const [role, setRole] = useState('principal');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState(''); // DD-MM-YYYY ఫార్మాట్
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  // స్టాఫ్ లిస్ట్ స్టేట్స్
  const [staffList, setStaffList] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  const handleLogout = () => navigate('/');

  const fetchStaff = async () => {
    setListLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaffList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'manage') fetchStaff();
  }, [view]);

  // DD-MM-YYYY ఇన్‌పుట్ హ్యాండ్లర్
  const handleDobChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, ''); // నంబర్స్ మాత్రమే
    if (value.length > 8) value = value.slice(0, 8);
    
    // ఆటోమేటిక్ గా హైఫన్ (-) వేయడం
    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 2);
    if (value.length > 2) formatted += '-' + value.slice(2, 4);
    if (value.length > 4) formatted += '-' + value.slice(4, 8);
    
    setDob(formatted);

    // పిన్ కాలిక్యులేషన్ (DDMMYY ఫార్ములా)
    if (formatted.length === 10) {
      const parts = formatted.split('-');
      const dd = parts[0];
      const mm = parts[1];
      const yy = parts[2].slice(-2);
      
      const calculatedPin = 919720 - parseInt(`${dd}${mm}${yy}`);
      setPin(calculatedPin);
    } else {
      setPin('');
    }
  };

  // స్టాఫ్ క్రియేట్ / అప్డేట్
  const handleCreateOrUpdateStaff = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // వాలిడేషన్
    if (!name || name.trim().toLowerCase() === 'name' || name.trim().toLowerCase() === 'office staff') {
      setMessage("Please enter a valid full name.");
      setLoading(false);
      return;
    }
    if (dob.length !== 10) {
      setMessage("Please enter Date of Birth in DD-MM-YYYY format.");
      setLoading(false);
      return;
    }

    try {
      if (editId) {
        await updateDoc(doc(db, "users", editId), { name, gender, role, phone, dob, pin: Number(pin) });
        setMessage("Staff Updated Successfully! ✅");
        setEditId(null);
      } else {
        await addDoc(collection(db, "users"), { 
          name, gender, role, phone, dob, pin: Number(pin), hasSetPin: false, createdAt: new Date() 
        });
        setMessage("Staff Created Successfully! 🎉");
      }
      setName(''); setPhone(''); setDob(''); setPin('');
      setTimeout(() => { setMessage(''); setView('manage'); }, 1500);
    } catch (err) {
      setMessage("Error processing request. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (staff) => {
    setEditId(staff.id); 
    setName(staff.name); 
    setGender(staff.gender || 'male'); 
    setRole(staff.role); 
    setPhone(staff.phone); 
    setDob(staff.dob); 
    setPin(staff.pin);
    setView('create');
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this staff?")) {
      await deleteDoc(doc(db, "users", id));
      fetchStaff(); 
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>ADMIN DASHBOARD</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/')} title="Home">🏠</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        
        {/* 1. DASHBOARD VIEW */}
        {view === 'dashboard' && (
          <>
            <div className="premium-welcome-card">
              <h2>🌟 Welcome back,<br/>Super Admin 👋</h2>
              <p>Here is what's happening today.</p>
            </div>
            <h3 style={{ color: 'var(--text-main)', marginBottom: '15px', alignSelf: 'flex-start', maxWidth: '600px', width: '100%', fontSize: '1.2rem' }}>Quick Actions</h3>
            <div className="grid-container" style={{ maxWidth: '600px' }}>
              <div className="card" onClick={() => { setEditId(null); setName(''); setPhone(''); setDob(''); setPin(''); setView('create'); }}>
                <span className="card-icon">➕</span><h3 className="card-title">Create Staff</h3>
              </div>
              <div className="card" onClick={() => setView('manage')}>
                <span className="card-icon">👥</span><h3 className="card-title">Manage Staff</h3>
              </div>
              <div className="card" onClick={() => alert("Settings Coming Soon!")}>
                <span className="card-icon">⚙️</span><h3 className="card-title">App Settings</h3>
              </div>
              <div className="card" onClick={() => alert("Reports Coming Soon!")}>
                <span className="card-icon">📊</span><h3 className="card-title">System Reports</h3>
              </div>
            </div>
          </>
        )}

        {/* 2. CREATE STAFF VIEW */}
        {view === 'create' && (
          <div className="login-card" style={{ maxWidth: '450px', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{editId ? 'Edit Staff' : 'Create Staff'}</h2>
              <button className="icon-btn" onClick={() => { setView('manage'); setEditId(null); }} style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '1.2rem' }}>✖</button>
            </div>
            {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold' }}>{message}</p>}
            
            <form onSubmit={handleCreateOrUpdateStaff} className="w-100">
              <div className="input-group"><label>👤 Name</label><input type="text" className="input-field" placeholder="Enter full name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              
              <div className="input-group">
                <label>🚻 Gender</label>
                <select className="input-field" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div className="input-group">
                <label>🎭 Role</label>
                <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="principal">Principal</option>
                  <option value="vice-principal">Vice Principal</option>
                </select>
              </div>

              <div className="input-group"><label>📱 Phone Number</label><input type="tel" className="input-field" placeholder="9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
              
              <div className="input-group">
                <label>🎂 Date of Birth (DD-MM-YYYY)</label>
                <input type="text" className="input-field" placeholder="DD-MM-YYYY" value={dob} onChange={handleDobChange} required />
              </div>
              
              <div className="input-group" style={{ background: 'rgba(74, 144, 226, 0.1)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                <label style={{ margin: 0, color: 'var(--brand-blue)' }}>🔑 Auto PIN:</label>
                <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-main)' }}>{pin ? pin : 'XXXXXX'}</span>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'SAVING...' : (editId ? 'UPDATE ACCOUNT' : 'CREATE ACCOUNT')}</button>
            </form>
          </div>
        )}

        {/* 3. MANAGE STAFF VIEW */}
        {view === 'manage' && (
          <div className="login-card" style={{ maxWidth: '600px', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Manage Staff</h2>
              <button className="icon-btn" onClick={() => setView('dashboard')} style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '1.2rem' }}>✖</button>
            </div>
            {listLoading ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</p> : staffList.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No staff found.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '400px', overflowY: 'auto' }}>
                {staffList.map((staff) => (
                  <div key={staff.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <div style={{ textAlign: 'left' }}>
                      <h4 style={{ color: 'var(--text-main)', margin: 0 }}>{staff.gender === 'female' ? 'Smt. ' : 'Sri '}{staff.name} Garu</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>{staff.role} | {staff.phone}</p>
                      <p style={{ color: 'var(--brand-blue)', fontSize: '0.85rem', margin: 0, fontWeight: 'bold' }}>PIN: {staff.pin}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEditClick(staff)} style={{ background: '#F59E0B', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Edit</button>
                      <button onClick={() => handleDelete(staff.id)} style={{ background: 'var(--danger)', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default SuperAdminDashboard;