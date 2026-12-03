import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from './firebase';
import { schoolData } from './classData';
import './App.css';

function Reports({ isDarkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('school'); // 'school' or 'class'
  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
  });
  
  const [reportData, setReportData] = useState([]);
  const [schoolTotal, setSchoolTotal] = useState({ p: 0, a: 0, l: 0, percentage: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentYear = new Date().getFullYear();
  const months = [
    { value: `01-${currentYear}`, label: `January ${currentYear}` },
    { value: `02-${currentYear}`, label: `February ${currentYear}` },
    { value: `03-${currentYear}`, label: `March ${currentYear}` },
    { value: `04-${currentYear}`, label: `April ${currentYear}` },
    { value: `05-${currentYear}`, label: `May ${currentYear}` },
    { value: `06-${currentYear}`, label: `June ${currentYear}` },
    { value: `07-${currentYear}`, label: `July ${currentYear}` },
    { value: `08-${currentYear}`, label: `August ${currentYear}` },
    { value: `09-${currentYear}`, label: `September ${currentYear}` },
    { value: `10-${currentYear}`, label: `October ${currentYear}` },
    { value: `11-${currentYear}`, label: `November ${currentYear}` },
    { value: `12-${currentYear}`, label: `December ${currentYear}` },
  ];

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      setError('');
      setReportData([]);
      setSchoolTotal({ p: 0, a: 0, l: 0, percentage: 0 });

      try {
        if (activeTab === 'class') {
          // క్లాస్ వైజ్ రిపోర్ట్
          const attDocId = `${selectedClass}_${selectedMonth}`;
          const attRef = doc(db, "attendance", attDocId);
          const attSnap = await getDoc(attRef);

          if (!attSnap.exists()) {
            setError("No attendance data found for this class/month.");
            setLoading(false);
            return;
          }

          const data = attSnap.data();
          const records = data.records || {};

          const classRef = doc(db, "classes", selectedClass);
          const classSnap = await getDoc(classRef);
          const totalStudents = classSnap.exists() ? classSnap.data().strength : 0;

          const dailyReport = Object.keys(records).map(date => {
            const dayRecords = records[date];
            let p = 0, a = 0, l = 0;
            
            Object.values(dayRecords).forEach(status => {
              if (status === 'P') p++;
              else if (status === 'A') a++;
              else if (status === 'L') l++;
            });

            const percentage = totalStudents > 0 ? Math.round((p / totalStudents) * 100) : 0;
            return { date, p, a, l, percentage };
          });

          dailyReport.sort((a, b) => {
            const dateA = a.date.split('-').reverse().join('');
            const dateB = b.date.split('-').reverse().join('');
            return dateA.localeCompare(dateB);
          });

          setReportData(dailyReport);
        } else {
          // స్కూల్ టోటల్ రిపోర్ట్ (అన్ని క్లాసుల మొత్తం)
          let totalP = 0, totalA = 0, totalL = 0, totalStudents = 0;
          
          for (const cls of Object.keys(schoolData)) {
            const attDocId = `${cls}_${selectedMonth}`;
            const attRef = doc(db, "attendance", attDocId);
            const attSnap = await getDoc(attRef);
            
            if (attSnap.exists()) {
              const data = attSnap.data();
              const records = data.records || {};
              
              Object.values(records).forEach(dayRecords => {
                Object.values(dayRecords).forEach(status => {
                  if (status === 'P') totalP++;
                  else if (status === 'A') totalA++;
                  else if (status === 'L') totalL++;
                });
              });
            }

            // క్లాస్ స్ట్రెంత్ కలపడం
            const classRef = doc(db, "classes", cls);
            const classSnap = await getDoc(classRef);
            if (classSnap.exists()) {
              totalStudents += classSnap.data().strength;
            }
          }

          // స్కూల్ మొత్తం పర్సెంటేజ్ (సుమారుగా)
          const totalDays = Object.keys(schoolData).length * 25; // ఉదాహరణకు నెలకి 25 రోజులు
          const totalPossible = totalStudents * totalDays;
          const percentage = totalPossible > 0 ? Math.round((totalP / totalPossible) * 100) : 0;

          setSchoolTotal({ p: totalP, a: totalA, l: totalL, percentage });
        }
      } catch (err) {
        console.error(err);
        setError("Error loading report.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [activeTab, selectedClass, selectedMonth]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-area">
          <img src="/logo.png" alt="Logo" className="header-logo" />
          <h1>ATTENDANCE REPORTS</h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/principal-dashboard')}>←</button>
          <button className="icon-btn" onClick={toggleDarkMode}>{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <main className="main-content admin-content">
        <div className="premium-card" style={{ maxWidth: '700px', width: '100%' }}>
          <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Attendance Report</h2>

          {/* ట్యాబ్స్ */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={() => setActiveTab('school')} className={activeTab === 'school' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1 }}>🏫 School Total</button>
            <button onClick={() => setActiveTab('class')} className={activeTab === 'class' ? 'btn-primary' : 'btn-quick'} style={{ flex: 1 }}>👥 Class Wise</button>
          </div>

          {/* ఫిల్టర్స్ */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            {activeTab === 'class' && (
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Select Class</label>
                <select className="input-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                  {Object.keys(schoolData).map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Select Month</label>
              <select className="input-field" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                {months.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p style={{ color: 'var(--danger)', textAlign: 'center', fontWeight: 'bold' }}>{error}</p>}
          
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading report...</p>
          ) : activeTab === 'school' ? (
            // స్కూల్ టోటల్ వ్యూ
            <div style={{ textAlign: 'center', padding: '30px' }}>
              <h3 style={{ color: 'var(--text-main)', marginBottom: '20px' }}>School Overall Attendance</h3>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '20px' }}>
                <div>
                  <h4 style={{ color: 'var(--brand-green)', margin: 0 }}>{schoolTotal.p}</h4>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>Total Present</p>
                </div>
                <div>
                  <h4 style={{ color: 'var(--danger)', margin: 0 }}>{schoolTotal.a}</h4>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>Total Absent</p>
                </div>
                <div>
                  <h4 style={{ color: '#F59E0B', margin: 0 }}>{schoolTotal.l}</h4>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>Total Leave</p>
                </div>
              </div>
              <h2 style={{ color: 'var(--brand-blue)', fontSize: '2rem', margin: 0 }}>{schoolTotal.percentage}%</h2>
              <p style={{ color: 'var(--text-muted)' }}>Overall Percentage</p>
            </div>
          ) : (
            // క్లాస్ వైజ్ వ్యూ
            reportData.length > 0 ? (
              <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ background: 'var(--brand-blue)', color: 'white' }}>
                      <th style={{ padding: '10px', borderRadius: '8px 0 0 0' }}>Date</th>
                      <th style={{ padding: '10px' }}>Present</th>
                      <th style={{ padding: '10px' }}>Absent</th>
                      <th style={{ padding: '10px' }}>Leave</th>
                      <th style={{ padding: '10px', borderRadius: '0 8px 0 0' }}>%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '10px', color: 'var(--text-main)', fontWeight: 'bold' }}>{row.date}</td>
                        <td style={{ padding: '10px', color: 'var(--brand-green)' }}>{row.p}</td>
                        <td style={{ padding: '10px', color: 'var(--danger)' }}>{row.a}</td>
                        <td style={{ padding: '10px', color: '#F59E0B' }}>{row.l}</td>
                        <td style={{ padding: '10px', color: 'var(--brand-blue)', fontWeight: 'bold' }}>{row.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              !error && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No data available.</p>
            )
          )}
        </div>
      </main>
    </div>
  );
}

export default Reports;