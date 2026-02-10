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
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<Employee />} />
        <Route path="/attendances" element={<EmpAttendence />} />
        <Route path="/calendar" element={<Calender />} />
        <Route path="/leaves" element={<LeaveManagement />} />
        <Route path="/payroll" element={<Taxasion />} />
        <Route path="/documents" element={<Chatting />} />
        <Route path="/apps" element={<Apps />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
