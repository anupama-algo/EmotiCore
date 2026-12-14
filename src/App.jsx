
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet
} from 'react-router-dom';

// Import application pages.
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

// Import global theme provider for managing application themes.
import { ThemeProvider } from './context/ThemeContext';

// Import reusable layout and route protection components.
import Footer from './components/Footer.jsx';
import SettingsPage from './pages/SettingsPage';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Import additional game pages.
import ColorHarmony from './pages/ColorHarmony.jsx';
import MemoryMatrix from './pages/MemoryMatrix.jsx';

// Import password reset page.
import ResetPassword from './pages/ResetPassword.jsx';


// MainLayout provides a shared layout for pages.
// Outlet renders the currently matched child route.
// Footer is displayed below the page content.
function MainLayout() {
  return (
    <>
      <Outlet />
      <Footer />
    </>
  );
}


// App is the root component that defines the application's
// routing structure and global providers.
function App() {
  return (
    // ThemeProvider makes theme state available to child components.
    <ThemeProvider>

      {/* BrowserRouter enables client-side navigation using browser URLs. */}
      <BrowserRouter>

        {/* Routes contains all route definitions of EmotiCore. */}
        <Routes>

          {/* MainLayout is shared by all nested routes. */}
          <Route element={<MainLayout />}>

            {/* PUBLIC ROUTES: Accessible without authentication. */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-use" element={<TermsOfUse />} />

            {/* PROTECTED ROUTES: Rendered through ProtectedRoute
                to check whether the user has an authenticated session. */}
            <Route element={<ProtectedRoute />}>

              {/* Calibration and dashboard pages. */}
              <Route path="/calibration" element={<Calibration />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Game arena and individual game pages. */}
              <Route path="/game-arena" element={<GameArenaPage />} />
              <Route path="/focus-flow" element={<FocusFlow />} />
              <Route path="/mindful-escape" element={<MindfulEscape />} />
              <Route path="/color-harmony" element={<ColorHarmony />} />
              <Route path="/memory-matrix" element={<MemoryMatrix />} />

              {/* Analytics and user settings pages. */}
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Password reset page. */}
              <Route path="/reset-password" element={<ResetPassword />} />

            </Route>
          </Route>
        </Routes>

      </BrowserRouter>
    </ThemeProvider>
  );
}

// Export App so it can be imported and rendered by main.jsx.
export default App;
