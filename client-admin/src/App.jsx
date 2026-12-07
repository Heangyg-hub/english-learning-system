import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProgramsPage from './pages/ProgramsPage';
import LevelsPage from './pages/LevelsPage';
import CurriculumPage from './pages/CurriculumPage';
import ClassSchedulePage from './pages/ClassSchedulePage';
import TeachersPage from './pages/TeachersPage';
import StudyItemsPage from './pages/StudyItemsPage';
import VocabularyPage from './pages/VocabularyPage';
import UsersPage from './pages/UsersPage';

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#2563eb',
          borderRadius: 8,
          fontFamily: "'Plus Jakarta Sans', 'Kantumruy Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="programs" element={<ProgramsPage />} />
              <Route path="levels" element={<LevelsPage />} />
              <Route path="curriculum" element={<CurriculumPage />} />
              <Route path="schedules" element={<ClassSchedulePage />} />
              <Route path="teachers" element={<TeachersPage />} />
              <Route path="dictionary" element={<VocabularyPage />} />
              <Route path="grammar" element={<StudyItemsPage type="grammar" />} />
              <Route path="sentences" element={<StudyItemsPage type="sentence" />} />
              <Route path="measure-words" element={<StudyItemsPage type="measure_word" />} />
              <Route path="users" element={<UsersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
}

