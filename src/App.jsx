
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';

import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Calibration from './pages/Calibration.jsx';
import Dashboard from './pages/Dashboard.jsx';
import GameArenaPage from './pages/GameArenaPage';
import About from './pages/About.jsx';
import Demo from './pages/Demo.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import FocusFlow from './pages/FocusFlow.jsx';
import MindfulEscape from './pages/MindfulEscape';
import TermsOfUse from './pages/TermsOfUse.jsx';
import AnalyticsPage from './pages/AnalyticsPage';
import { ThemeProvider } from './context/ThemeContext';
import Footer from './components/Footer.jsx';
import SettingsPage from './pages/SettingsPage';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ColorHarmony from './pages/ColorHarmony.jsx';
import MemoryMatrix from './pages/MemoryMatrix.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

function MainLayout() {
  return (
    <>
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-use" element={<TermsOfUse />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/calibration" element={<Calibration />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/game-arena" element={<GameArenaPage />} />
              <Route path="/focus-flow" element={<FocusFlow />} />
              <Route path="/mindful-escape" element={<MindfulEscape />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/color-harmony" element={<ColorHarmony />} />
              <Route path="/memory-matrix" element={<MemoryMatrix />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
