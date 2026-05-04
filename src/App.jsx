import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from './Screens/authScreens/splashScreen';
import LoginScreen from './Screens/authScreens/loginScreen';
import Dashboard from './Screens/mainScreens/dashboard';
import Employee from './Screens/mainScreens/employee';
import EmpAttendence from './Screens/mainScreens/empAttendence';
import Calender from './Screens/mainScreens/calender';
import LeaveManagement from './Screens/mainScreens/leaveManagement';
import Taxasion from './Screens/mainScreens/taxasion';
import Chatting from './Screens/mainScreens/chatting';
import Settings from './Screens/mainScreens/settings';
import Help from './Screens/mainScreens/help';
import Apps from './Screens/mainScreens/apps';
import JobApplicants from './Screens/mainScreens/jobApplicants';
import ResignedEmployees from './Screens/mainScreens/resignedEmployees';
import { authStorage } from './lib/authStorage';
import './App.css';

const ProtectedRoute = ({ children }) => {
  if (!authStorage.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  if (!authStorage.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (!authStorage.isAdmin()) {
    authStorage.clear();
    return <Navigate to="/login" replace state={{ error: 'Only admin can access the admin dashboard.' }} />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
        <Route path="/employees" element={<AdminRoute><Employee /></AdminRoute>} />
        <Route path="/attendances" element={<AdminRoute><EmpAttendence /></AdminRoute>} />
        <Route path="/calendar" element={<AdminRoute><Calender /></AdminRoute>} />
        <Route path="/leaves" element={<AdminRoute><LeaveManagement /></AdminRoute>} />
        <Route path="/payroll" element={<AdminRoute><Taxasion /></AdminRoute>} />
        <Route path="/chat" element={<AdminRoute><Chatting /></AdminRoute>} />
        <Route path="/documents" element={<Navigate to="/chat" replace />} />
        <Route path="/apps" element={<AdminRoute><Apps /></AdminRoute>} />
        <Route path="/settings" element={<AdminRoute><Settings /></AdminRoute>} />
        <Route path="/help" element={<AdminRoute><Help /></AdminRoute>} />
        <Route path="/job-applicants" element={<AdminRoute><JobApplicants /></AdminRoute>} />
        <Route path="/resigned-employees" element={<AdminRoute><ResignedEmployees /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
