import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import Home from './pages/student/Home';
import MyCourses from './pages/student/MyCourses';
import CourseViewer from './pages/student/CourseViewer';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import CreateCourse from './pages/teacher/CreateCourse';
import CourseDetail from './pages/teacher/CourseDetail';
import { useAuth } from './context/AuthContext';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <LandingPage />;
  if (user.role === 'teacher') return <Navigate to="/teacher" replace />;
  return <Navigate to="/home" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<RootRedirect />} />
      {/* Always shows the marketing page, even while logged in — used by the
          "Skillify" logo link in the dashboard header. */}
      <Route path="/welcome" element={<LandingPage />} />

      {/* Student area */}
      <Route element={<ProtectedRoute role="student" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/my-courses" element={<MyCourses />} />
          <Route path="/courses/:id" element={<CourseViewer />} />
        </Route>
      </Route>

      {/* Teacher area */}
      <Route element={<ProtectedRoute role="teacher" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/courses/new" element={<CreateCourse />} />
          <Route path="/teacher/courses/:id" element={<CourseDetail />} />
          {/* Same viewer students use, so a teacher can preview their course's
              videos/PDFs exactly as students see them — just without the
              mark-complete/progress-tracking bits (handled inside CourseViewer). */}
          <Route path="/teacher/courses/:id/preview" element={<CourseViewer />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
