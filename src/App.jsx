import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Home from './Home';
import Welcome from './Welcome';
import SchoolDashboard from './SchoolDashboard';
import SuperAdminLogin from './SuperAdminLogin';
import SuperAdminDashboard from './SuperAdminDashboard';
import PrincipalLogin from './PrincipalLogin';
import PrincipalDashboard from './PrincipalDashboard';
import VicePrincipalDashboard from './VicePrincipalDashboard';
import InchargeLogin from './InchargeLogin';
import InchargeDashboard from './InchargeDashboard';
import CreateClassroom from './CreateClassroom';
import Attendance from './Attendance';
import EDiary from './EDiary'; 
import Approvals from './Approvals'; 
import ParentLogin from './ParentLogin';
import ParentDashboard from './ParentDashboard';
import ParentEDiary from './ParentEDiary';
import ParentAttendance from './ParentAttendance';
import Reports from './Reports';
import TeacherLogin from './TeacherLogin';
import TeacherDashboard from './TeacherDashboard';
import OfficeLogin from './OfficeLogin'; 
import OfficeDashboard from './OfficeDashboard'; 
import CreateNotice from './CreateNotice'; 
import NoticeBoard from './NoticeBoard'; 
import EDiaryBoard from './EDiaryBoard'; 
import ApplyLeave from './ApplyLeave'; 
import LeaveApprovals from './LeaveApprovals'; 
import OfficeFees from './OfficeFees'; 
import OfficeBus from './OfficeBus'; 
import OfficeExams from './OfficeExams'; 
import OfficeTimetable from './OfficeTimetable'; 
import TeacherAnnouncement from './TeacherAnnouncement'; 
import MySubmissions from './MySubmissions';
import StudentLeave from './StudentLeave';
import StudentLeaveApprovals from './StudentLeaveApprovals';
import AddChild from './AddChild';
import Footer from './Footer';
import './App.css';

const SessionManager = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const publicPages = ['/', '/welcome', '/school-dashboard', '/super-admin-login', '/principal-login', '/incharge-login', '/parent-login', '/teacher-login', '/office-login'];
    
    if (publicPages.includes(location.pathname)) return;

    let timeout;
    const TIMEOUT_MS = 15 * 60 * 1000;

    const handleLogout = () => {
      sessionStorage.removeItem('loggedInUser');
      sessionStorage.removeItem('loggedInParent');
      localStorage.removeItem('loggedInUser');
      alert("Session expired! Please login again.");
      navigate('/');
    };

    const resetTimer = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(handleLogout, TIMEOUT_MS);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('scroll', resetTimer);

    resetTimer();

    return () => {
      if (timeout) clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('scroll', resetTimer);
    };
  }, [location.pathname, navigate]);

  return null;
};

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <Router>
      <SessionManager />
      <div className="app-wrapper">
        <Routes>
          {/* Basic Routes */}
          <Route path="/" element={<Home isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/welcome" element={<Welcome isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/school-dashboard" element={<SchoolDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          
          {/* Super Admin Routes */}
          <Route path="/super-admin-login" element={<SuperAdminLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/super-admin-dashboard" element={<SuperAdminDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          
          {/* Principal Routes */}
          <Route path="/principal-login" element={<PrincipalLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/principal-dashboard" element={<PrincipalDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/vice-principal-dashboard" element={<VicePrincipalDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/approvals" element={<Approvals isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/reports" element={<Reports isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/create-notice" element={<CreateNotice isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/notice-board" element={<NoticeBoard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/ediary-board" element={<EDiaryBoard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/leave-approvals" element={<LeaveApprovals isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/student-leave-approvals" element={<StudentLeaveApprovals isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          
          {/* Incharge Routes */}
          <Route path="/incharge-login" element={<InchargeLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/incharge-dashboard" element={<InchargeDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/create-classroom" element={<CreateClassroom isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/attendance" element={<Attendance isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/ediary" element={<EDiary isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/apply-leave" element={<ApplyLeave isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          
          {/* Teacher Routes */}
          <Route path="/teacher-login" element={<TeacherLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/teacher-dashboard" element={<TeacherDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/teacher-announcement" element={<TeacherAnnouncement isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />

          {/* Office Routes */}
          <Route path="/office-login" element={<OfficeLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/office-dashboard" element={<OfficeDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/office-fees" element={<OfficeFees isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/office-bus" element={<OfficeBus isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/office-exams" element={<OfficeExams isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/office-timetable" element={<OfficeTimetable isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />

          {/* Common Routes (All Staff) */}
          <Route path="/my-submissions" element={<MySubmissions isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />

          {/* Parent Routes */}
          <Route path="/parent-login" element={<ParentLogin isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/parent-dashboard" element={<ParentDashboard isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/parent-ediary" element={<ParentEDiary isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/parent-attendance" element={<ParentAttendance isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/student-leave" element={<StudentLeave isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/add-child" element={<AddChild isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;