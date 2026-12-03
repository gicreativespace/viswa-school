import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, getDoc, setDoc, query, where } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData'; 
import './App.css';

function PrincipalDashboard({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('loggedInUser'));

  useEffect(() => {
    if (!user) navigate('/principal-login');
  }, [user, navigate]);

  const [view, setView] = useState('dashboard');
  const [autoApprove, setAutoApprove] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [gender, setGender] = useState('male');
  const [role, setRole] = useState('teacher');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const [selectedInchargeClasses, setSelectedInchargeClasses] = useState([]);
  const [currentClass, setCurrentClass] = useState('');
  const [currentSubjects, setCurrentSubjects] = useState([]);
  const [assignedData, setAssignedData] = useState([]);

  const [staffList, setStaffList] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  // బ్యాడ్జ్ కౌంట్స్
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [pendingStudentLeaves, setPendingStudentLeaves] = useState(0);

  // "New" ఇండికేటర్ కౌంట్స్
  const [newNotices, setNewNotices] = useState(0);
  const [newDiaries, setNewDiaries] = useState(0);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "appSettings");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setAutoApprove(docSnap.data().autoApprove || false);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setSettingsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // బ్యాడ్జ్ కౌంట్స్ తెచ్చుకోవడం
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const q1 = query(collection(db, "ediary"), where("status", "==", "pending"));
        const snap1 = await getDocs(q1);
        const q2 = query(collection(db, "attendance"), where("status", "==", "pending"));
        const snap2 = await getDocs(q2);
        setPendingApprovals(snap1.size + snap2.size);

        const q3 = query(collection(db, "leaves"), where("status", "==", "pending"), where("type", "!=", "student"));
        const snap3 = await getDocs(q3);
        setPendingLeaves(snap3.size);

        const q4 = query(collection(db, "leaves"), where("status", "==", "pending"), where("type", "==", "student"));
        const snap4 = await getDocs(q4);
        setPendingStudentLeaves(snap4.size);
      } catch (err) {
        console.error("Error fetching counts:", err);
      }
    };
    fetchCounts();
  }, []);

  // "New" ఇండికేటర్ కౌంట్స్ తెచ్చుకోవడం
  useEffect(() => {
    const fetchNewItems = async () => {
      try {
        const lastSeenNotice = localStorage.getItem('lastSeenNoticeTime') || '0';
        const lastSeenDiary = localStorage.getItem('lastSeenDiaryTime') || '0';

        // కొత్త నోటీసులు
        const q1 = query(
          collection(db, "notices"),
          where("status", "==", "approved"),
          where("createdAt", ">", new Date(parseInt(lastSeenNotice)))
        );
        const snap1 = await getDocs(q1);
        setNewNotices(snap1.size);

        // కొత్త డైరీలు
        const q2 = query(
          collection(db, "ediary"),
          where("status", "==", "approved"),
          where("updatedAt", ">", new Date(parseInt(lastSeenDiary)))
        );
        const snap2 = await getDocs(q2);
        setNewDiaries(snap2.size);
      } catch (err) {
        console.error("Error fetching new items:", err);
      }
    };
    fetchNewItems();
  }, []);

  const handleAutoApproveToggle = async () => {
    const newVal = !autoApprove;
    setAutoApprove(newVal);
    try {
      const docRef = doc(db, "settings", "appSettings");
      await setDoc(docRef, { autoApprove: newVal }, { merge: true });
    } catch (err) {
      console.error("Error updating settings:", err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getRespectfulName = (name, gender, role) => {
    if (!name) return "";
    let prefix = (gender === 'female') ? 'Smt. ' : 'Sri ';
    let roleStr = role ? ` (${role.replace('-', ' ').toUpperCase()})` : '';
    return `${prefix}${name} Garu${roleStr}`;
  };

  const handleLogout = () => {
    sessionStorage.removeItem('loggedInUser');
    localStorage.removeItem('loggedInUser');
    navigate('/');
  };

  const fetchStaff = async () => {
    setListLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaffList(data.filter(u => u.role !== 'principal' && u.role !== 'vice-principal'));
    } catch (err) {
      console.error(err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'manage') fetchStaff();
  }, [view]);

  const handleDobChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 2);
    if (value.length > 2) formatted += '-' + value.slice(2, 4);
    if (value.length > 4) formatted += '-' + value.slice(4, 8);
    setDob(formatted);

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

  const handleInchargeClassToggle = (cls) => {
    setSelectedInchargeClasses(prev => 
      prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]
    );
  };

  const handleClassSelect = (cls) => {
    setCurrentClass(cls);
    setCurrentSubjects([]);
  };

  const toggleSubject = (sub) => {
    setCurrentSubjects(prev => 
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  };

  const handleAddClassData = () => {
    if (!currentClass) { setMessage("Please select a class."); return; }
    if (role === 'teacher' && currentSubjects.length === 0) { setMessage("Please select at least one subject."); return; }
    if (assignedData.find(item => item.class === currentClass)) { setMessage("This class is already added."); return; }

    const newAssignment = { class: currentClass, subjects: role === 'teacher' ? [...currentSubjects] : [] };
    setAssignedData([...assignedData, newAssignment]);
    setCurrentClass('');
    setCurrentSubjects([]);
    setMessage('');
  };

  const handleRemoveClassData = (index) => {
    setAssignedData(assignedData.filter((_, i) => i !== index));
  };

  const handleCreateOrUpdateStaff = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!name || name.trim().length < 3) { setMessage("Please enter a valid name."); setLoading(false); return; }
    if (dob.length !== 10) { setMessage("Please enter Date of Birth in DD-MM-YYYY format."); setLoading(false); return; }
    
    if (role === 'incharge' && selectedInchargeClasses.length === 0) {
      setMessage("Please select at least one class for Incharge."); setLoading(false); return;
    }
    if (role === 'teacher' && assignedData.length === 0) {
      setMessage("Please add at least one class for Teacher."); setLoading(false); return;
    }

    try {
      let finalAssignments = [];
      if (role === 'incharge') {
        finalAssignments = selectedInchargeClasses.map(cls => ({ class: cls, subjects: [] }));
      } else if (role === 'teacher') {
        finalAssignments = assignedData;
      }

      const staffData = {
        name: String(name),
        gender: String(gender),
        role: String(role),
        phone: String(phone),
        dob: String(dob),
        pin: Number(pin),
        assignments: finalAssignments,
        updatedAt: new Date()
      };

      if (!editId) {
        staffData.hasSetPin = false;
        staffData.createdAt = new Date();
      }

      if (editId) {
        await updateDoc(doc(db, "users", editId), staffData);
        setMessage("Staff Updated Successfully! ✅");
        setEditId(null);
      } else {
        await addDoc(collection(db, "users"), staffData);
        setMessage("Staff Created Successfully! 🎉");
      }
      
      setName(''); setPhone(''); setDob(''); setPin(''); setAssignedData([]); setSelectedInchargeClasses([]);
      setTimeout(() => { setMessage(''); setView('manage'); }, 1500);
    } catch (err) {
      console.error("Firebase Error:", err);
      setMessage("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (staff) => {
    setEditId(staff.id); 
    setName(staff.name); setGender(staff.gender || 'male'); setRole(staff.role); setPhone(staff.phone); setDob(staff.dob); setPin(staff.pin);
    
    if (staff.role === 'incharge') {
      setSelectedInchargeClasses(staff.assignments?.map(a => a.class) || []);
      setAssignedData([]);
    } else {
      setAssignedData(staff.assignments || []);
      setSelectedInchargeClasses([]);
    }
    setView('create');
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this staff?")) {
      await deleteDoc(doc(db, "users", id));
      fetchStaff(); 
    }
  };

  if (!user) return null;

  // బ్యాడ్జ్ కాంపోనెంట్
  const Badge = ({ count, color = 'var(--danger)' }) => {
    if (count === 0) return null;
    return (
      <span style={{
        position: 'absolute', top: '8px', right: '8px',
        background: color, color: 'white', borderRadius: '50%',
        width: '20px', height: '20px', fontSize: '0.7rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold'
      }}>
        {count > 9 ? '9+' : count}
      </span>
    );
  };

  // New బ్యాడ్జ్ కాంపోనెంట్
  const NewBadge = ({ count }) => {
    if (count === 0) return null;
    return (
      <span style={{
        position: 'absolute', top: '8px', right: '8px',
        background: 'var(--brand-green)', color: 'white', borderRadius: '12px',
        padding: '2px 8px', fontSize: '0.7rem', fontWeight: 'bold'
      }}>
        {count} New
      </span>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>{user?.role === 'vice-principal' ? 'VICE PRINCIPAL DASHBOARD' : 'PRINCIPAL DASHBOARD'}</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main-content admin-content">
        {view === 'dashboard' && (
          <>
            <div className="premium-welcome-card">
              <h2>🌟 {getGreeting()},<br/>{getRespectfulName(user?.name, user?.gender, user?.role)} 👋</h2>
              <p>"Your leadership shapes the future of our institution."</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-bg)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)', marginBottom: '20px', width: '100%', maxWidth: '600px' }}>
              <div>
                <h4 style={{ margin: 0, color: 'var(--text-main)' }}>Auto-Approve Requests</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Automatically approve Incharge requests.</p>
              </div>
              <label className="switch">
                <input type="checkbox" checked={autoApprove} onChange={handleAutoApproveToggle} disabled={settingsLoading} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="grid-container">
              <div className="card" onClick={() => navigate('/approvals')} style={{ position: 'relative' }}>
                <span className="card-icon">✅</span><h3 className="card-title">Approvals</h3>
                <Badge count={pendingApprovals} />
              </div>
              <div className="card" onClick={() => navigate('/leave-approvals')} style={{ position: 'relative' }}>
                <span className="card-icon">🏖️</span><h3 className="card-title">Leave Approvals</h3>
                <Badge count={pendingLeaves} />
              </div>
              <div className="card" onClick={() => navigate('/student-leave-approvals')} style={{ position: 'relative' }}>
                <span className="card-icon">🧑‍🎓</span><h3 className="card-title">Student Leaves</h3>
                <Badge count={pendingStudentLeaves} />
              </div>
              <div className="card" onClick={() => navigate('/reports')}>
                <span className="card-icon">📊</span><h3 className="card-title">Attendance</h3>
              </div>
              
              <div className="card" onClick={() => navigate('/ediary-board')} style={{ position: 'relative' }}>
                <span className="card-icon">📖</span><h3 className="card-title">e-Diary Board</h3>
                <NewBadge count={newDiaries} />
              </div>
              
              <div className="card" onClick={() => navigate('/notice-board')} style={{ position: 'relative' }}>
                <span className="card-icon">📋</span><h3 className="card-title">Notice Board</h3>
                <NewBadge count={newNotices} />
              </div>
              
              <div className="card" onClick={() => navigate('/create-notice')}>
                <span className="card-icon">📢</span><h3 className="card-title">Create Notice</h3>
              </div>

              <div className="card" onClick={() => navigate('/my-submissions')}>
                <span className="card-icon">📋</span><h3 className="card-title">My Submissions</h3>
              </div>
            </div>

            <div className="quick-actions">
              <button className="btn-quick" onClick={() => { setEditId(null); setName(''); setPhone(''); setDob(''); setPin(''); setAssignedData([]); setSelectedInchargeClasses([]); setView('create'); }}>
                ➕ Create Staff
              </button>
              <button className="btn-quick" onClick={() => setView('manage')}>
                👥 Manage Staff
              </button>
            </div>
          </>
        )}

        {view === 'create' && (
          <div className="premium-card" style={{ maxWidth: '500px', width: '100%', position: 'relative' }}>
            <button className="icon-btn" onClick={() => { setView('manage'); setEditId(null); }} style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '1.2rem' }}>✖</button>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-main)', marginBottom: '20px' }}>{editId ? 'Edit Staff' : 'Create Staff'}</h2>
            
            {message && <p style={{ color: message.includes('Success') ? 'var(--brand-green)' : 'var(--danger)', marginBottom: '15px', fontWeight: 'bold' }}>{message}</p>}
            
            <form className="login-form" onSubmit={handleCreateOrUpdateStaff}>
              <div className="input-group"><label>👤 Name</label><input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="input-group"><label>🚻 Gender</label><select className="input-field" value={gender} onChange={(e) => setGender(e.target.value)}><option value="male">Male</option><option value="female">Female</option></select></div>
              
              <div className="input-group">
                <label>🎭 Role</label>
                <select className="input-field" value={role} onChange={(e) => { setRole(e.target.value); setAssignedData([]); setSelectedInchargeClasses([]); setCurrentClass(''); setCurrentSubjects([]); }}>
                  <option value="teacher">Teacher</option>
                  <option value="incharge">Incharge</option>
                  <option value="office">Office Staff</option>
                </select>
              </div>

              <div className="input-group"><label>📱 Phone Number</label><input type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
              <div className="input-group"><label>🎂 Date of Birth (DD-MM-YYYY)</label><input type="text" className="input-field" placeholder="DD-MM-YYYY" value={dob} onChange={handleDobChange} required /></div>
              
              <div className="input-group" style={{ background: 'rgba(74, 144, 226, 0.1)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                <label style={{ margin: 0, color: 'var(--brand-blue)' }}>🔑 Auto PIN:</label>
                <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-main)' }}>{pin ? pin : 'XXXXXX'}</span>
              </div>

              {role === 'incharge' && (
                <div style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)', marginBottom: '20px' }}>
                  <h4 style={{ color: 'var(--text-main)', marginBottom: '10px' }}>Select Classes (Incharge)</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {Object.keys(schoolData).map(cls => (
                      <label key={cls} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={selectedInchargeClasses.includes(cls)} 
                          onChange={() => handleInchargeClassToggle(cls)} 
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        {cls}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {role === 'teacher' && (
                <div style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)', marginBottom: '20px' }}>
                  <h4 style={{ color: 'var(--text-main)', marginBottom: '10px' }}>Assign Classes & Subjects (Teacher)</h4>
                  
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    <select className="input-field" style={{ flex: 1 }} value={currentClass} onChange={(e) => handleClassSelect(e.target.value)}>
                      <option value="">Select Class</option>
                      {Object.keys(schoolData).map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                    <button type="button" className="btn-primary" style={{ width: 'auto', marginTop: 0 }} onClick={handleAddClassData}>Add</button>
                  </div>

                  {currentClass && schoolData[currentClass] && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                      {schoolData[currentClass].map(sub => (
                        <button 
                          key={sub} type="button" 
                          onClick={() => toggleSubject(sub)}
                          style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--brand-blue)', background: currentSubjects.includes(sub) ? 'var(--brand-blue)' : 'transparent', color: currentSubjects.includes(sub) ? 'white' : 'var(--brand-blue)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {assignedData.map((data, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--card-bg)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                        <div style={{ textAlign: 'left' }}>
                          <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{data.class}</strong>
                          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{data.subjects.join(', ')}</p>
                        </div>
                        <button type="button" onClick={() => handleRemoveClassData(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '1rem' }}>✖</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'SAVING...' : (editId ? 'UPDATE ACCOUNT' : 'CREATE ACCOUNT')}</button>
            </form>
          </div>
        )}

        {view === 'manage' && (
          <div className="premium-card" style={{ maxWidth: '600px', width: '100%', position: 'relative' }}>
            <button className="icon-btn" onClick={() => setView('dashboard')} style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '1.2rem' }}>✖</button>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-main)', marginBottom: '20px' }}>Manage Staff</h2>
            {listLoading ? <p style={{ textAlign: 'center' }}>Loading...</p> : staffList.length === 0 ? <p style={{ textAlign: 'center' }}>No staff found.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '400px', overflowY: 'auto' }}>
                {staffList.map((staff) => (
                  <div key={staff.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-color)', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <div style={{ textAlign: 'left' }}>
                      <h4 style={{ color: 'var(--text-main)', margin: 0 }}>{getRespectfulName(staff.name, staff.gender, staff.role)}</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>{staff.phone}</p>
                      <p style={{ color: 'var(--brand-blue)', fontSize: '0.85rem', margin: 0, fontWeight: 'bold' }}>PIN: {staff.pin}</p>
                      {staff.assignments && staff.assignments.length > 0 && (
                        <p style={{ color: 'var(--brand-blue)', fontSize: '0.75rem', margin: '4px 0 0 0' }}>
                          {staff.assignments.map(a => a.class).join(', ')}
                        </p>
                      )}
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

export default PrincipalDashboard;