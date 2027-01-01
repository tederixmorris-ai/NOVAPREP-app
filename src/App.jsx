import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ThemeToggle from './components/common/ThemeToggle'
import ProtectedRoute from './components/auth/ProtectedRoute'
import PlaceholderPage from './pages/PlaceholderPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import StudentDashboard from './pages/student/StudentDashboard'
import CoursesPage from './pages/student/CoursesPage'
import CourseDetailPage from './pages/student/CourseDetailPage'
import ExamPage from './pages/student/ExamPage'
import ResultsPage from './pages/student/ResultsPage'
import AdminRoute from './components/auth/AdminRoute'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCoursesPage from './pages/admin/AdminCoursesPage'
import AdminQuestionsPage from './pages/admin/AdminQuestionsPage'
import AdminExamsPage from './pages/admin/AdminExamsPage'
import AdminStudentsPage from './pages/admin/AdminStudentsPage'
import AdminMediaPage from './pages/admin/AdminMediaPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import LeaderboardPage from './pages/student/LeaderboardPage'
import ProfilePage from './pages/student/ProfilePage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import LearningPage from './pages/student/LearningPage'
import AdminMaterialsPage from './pages/admin/AdminMaterialsPage'
import AdminAcademicPage from './pages/admin/AdminAcademicPage'

export default function App() {
  return <ThemeProvider>
    <AuthProvider>
      <ThemeToggle />
      <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/student" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
      <Route path="/student/courses/:courseCode" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
      <Route path="/student/exam/:testId" element={<ProtectedRoute><ExamPage /></ProtectedRoute>} />
      <Route path="/student/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
      <Route path="/student/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/student/bookmarks" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/student/notes" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/student/flashcards" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/student/materials" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/student/weak-areas" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/student/*" element={<ProtectedRoute><PlaceholderPage eyebrow="Student workspace" title="This student view is coming next" description="The authentication boundary and dashboard shell are ready. Course library, results and profile views will be added in the next iterations." action="Back to dashboard" /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/courses" element={<AdminRoute><AdminCoursesPage /></AdminRoute>} />
      <Route path="/admin/questions" element={<AdminRoute><AdminQuestionsPage /></AdminRoute>} />
      <Route path="/admin/exams" element={<AdminRoute><AdminExamsPage /></AdminRoute>} />
      <Route path="/admin/students" element={<AdminRoute><AdminStudentsPage /></AdminRoute>} />
      <Route path="/admin/media" element={<AdminRoute><AdminMediaPage /></AdminRoute>} />
      <Route path="/admin/materials" element={<AdminRoute><AdminMaterialsPage /></AdminRoute>} />
      <Route path="/admin/academic" element={<AdminRoute><AdminAcademicPage /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><AdminSettingsPage /></AdminRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </ThemeProvider>
}
