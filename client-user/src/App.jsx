import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { BiometricProvider } from './context/BiometricContext';
import BiometricLockOverlay from './components/BiometricLockOverlay';
import ProtectedRoute from './components/ProtectedRoute';
import UserLayout from './layouts/UserLayout';
import HomePage from './modules/home/HomePage';
import ProgramsPage from './modules/programs/ProgramsPage';
import ProgramLevelsPage from './modules/programs/ProgramLevelsPage';
import SubjectSessionsPage from './modules/programs/SubjectSessionsPage';
import SubjectClassDatesPage from './modules/programs/SubjectClassDatesPage';
import SessionDetailPage from './modules/programs/SessionDetailPage';
import DictionaryPage from './modules/dictionary/DictionaryPage';
import WordDetailPage from './modules/dictionary/WordDetailPage';
import ProfilePage from './modules/profile/ProfilePage';
import NotificationsPage from './modules/notifications/NotificationsPage';
import LoginPage from './modules/auth/LoginPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <BiometricProvider>
            <BiometricLockOverlay />
            <BrowserRouter>
              <Routes>
                {/* Standalone Authentication Screen (Image 3) */}
                <Route path="/login" element={<LoginPage />} />

                {/* Portal Layout Routes (Protected - requires login) */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <UserLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<HomePage />} />
                  <Route path="programs" element={<ProgramsPage />} />
                  <Route path="programs/:id" element={<ProgramLevelsPage />} />
                  <Route path="programs/:id/levels/:levelId" element={<SubjectSessionsPage />} />
                  <Route path="programs/:id/levels/:levelId/subjects/:subjectId" element={<SubjectClassDatesPage />} />
                  <Route path="programs/:id/levels/:levelId/subjects/:subjectId/sessions/:sessionId" element={<SessionDetailPage />} />
                  <Route path="dictionary" element={<DictionaryPage />} />
                  <Route path="dictionary/:id" element={<WordDetailPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="register" element={<Navigate to="/login" replace />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </BiometricProvider>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
