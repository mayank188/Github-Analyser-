import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Landing from './pages/Landing';
import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AuthPage from './pages/AuthPage';
import Compare from './pages/Compare';
import GitHubSubmissionCreate from './pages/GitHubSubmissionCreate';
import GitHubSubmissionPublic from './pages/GitHubSubmissionPublic';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen w-full">
          <BrowserRouter>
            <Navbar />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<AuthPage />} />

              {/* Candidate */}
              <Route
                path="/candidate"
                element={
                  <ProtectedRoute>
                    <CandidateDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/candidate/:username"
                element={
                  <ProtectedRoute>
                    <CandidateDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Recruiter */}
              <Route
                path="/recruiter"
                element={
                  <ProtectedRoute>
                    <RecruiterDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/submissions/create"
                element={
                  <ProtectedRoute>
                    <GitHubSubmissionCreate />
                  </ProtectedRoute>
                }
              />

              {/* Public submission */}
              <Route path="/submit/:formId" element={<GitHubSubmissionPublic />} />
              <Route path="/submit/:submissionId" element={<GitHubSubmissionPublic />} />


              {/* Compare */}
              <Route
                path="/compare"
                element={
                  <ProtectedRoute>
                    <Compare />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
