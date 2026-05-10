import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';

// Public
import Login from './pages/student/Login.jsx';
import Register from './pages/Register.jsx';

// Student
import StudentDashboard from './pages/student/Dashboard.jsx';
import MyRoom from './pages/student/MyRoom.jsx';
import StudentRequests from './pages/student/Requests.jsx';
import StudentPayments from './pages/student/Payments.jsx';
import StudentContracts from './pages/student/Contracts.jsx';
import StudentLeave from './pages/student/Leave.jsx';
import StudentViolations from './pages/student/Violations.jsx';
import StudentVisitors from './pages/student/Visitors.jsx';
import Profile from './pages/student/Profile.jsx';
import Support from './pages/Support.jsx';
import DormitoryInfo from './pages/DormitoryInfo.jsx';

// Admin
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminRooms from './pages/admin/Rooms.jsx';
import AdminRequests from './pages/admin/Requests.jsx';
import AdminPayments from './pages/admin/Payments.jsx';
import AdminContracts from './pages/admin/Contracts.jsx';
import AdminResidents from './pages/admin/Residents.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminViolations from './pages/admin/Violations.jsx';
import AdminVisitors from './pages/admin/Visitors.jsx';
import AdminInventory from './pages/admin/Inventory.jsx';
import AdminDiscounts from './pages/admin/Discounts.jsx';

// Teacher
import TeacherDashboard from './pages/teacher/Dashboard.jsx';
import TeacherRequests from './pages/teacher/Requests.jsx';
import TeacherRooms from './pages/teacher/Rooms.jsx';
import TeacherResidents from './pages/teacher/Residents.jsx';
import TeacherViolations from './pages/teacher/Violations.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'teacher') return <Navigate to="/teacher" replace />;
  return <StudentDashboard />;
}

function App() {
  return (
    <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Student */}
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/my-room" element={<MyRoom />} />
              <Route path="/requests" element={<StudentRequests />} />
              <Route path="/payments" element={<StudentPayments />} />
              <Route path="/contracts" element={<StudentContracts />} />
              <Route path="/leave" element={<StudentLeave />} />
              <Route path="/violations" element={<StudentViolations />} />
              <Route path="/visitors" element={<StudentVisitors />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/support" element={<Support />} />
              <Route path="/dormitory-info" element={<DormitoryInfo />} />
              <Route path="/faq" element={<Support />} />
              <Route path="/contact" element={<Support />} />
              <Route path="/guide" element={<Support />} />
              <Route path="/live-chat" element={<Support />} />

              {/* Admin */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/rooms" element={<AdminRooms />} />
              <Route path="/admin/requests" element={<AdminRequests />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/contracts" element={<AdminContracts />} />
              <Route path="/admin/residents" element={<AdminResidents />} />
              <Route path="/admin/violations" element={<AdminViolations />} />
              <Route path="/admin/visitors" element={<AdminVisitors />} />
              <Route path="/admin/inventory" element={<AdminInventory />} />
              <Route path="/admin/discounts" element={<AdminDiscounts />} />
              <Route path="/admin/users" element={<AdminUsers />} />

              {/* Teacher */}
              <Route path="/teacher" element={<TeacherDashboard />} />
              <Route path="/teacher/requests" element={<TeacherRequests />} />
              <Route path="/teacher/rooms" element={<TeacherRooms />} />
              <Route path="/teacher/residents" element={<TeacherResidents />} />
              <Route path="/teacher/violations" element={<TeacherViolations />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
