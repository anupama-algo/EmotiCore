
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useEffect, useState } from 'react';
import './SettingsPage.css';
import EmotionMonitor from '../components/EmotionMonitor';
import { signOut } from '../services/authService';
import { supabase } from '../lib/supabaseClient';
function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('Profile');

  // Read the currently logged-in user from the active browser session.
const [currentUser, setCurrentUser] = useState(null);
const [authLoading, setAuthLoading] = useState(true);

  // Load this user's details from the registered users list.
  const [profile, setProfile] = useState(() => {
    try {
      const users = JSON.parse(localStorage.getItem('emoticoreUsers') || '[]');
      const loggedInUser = JSON.parse(
        sessionStorage.getItem('emoticoreCurrentUser') || localStorage.getItem('emoticoreRememberedUser') || 'null'
      );
      const user = users.find((item) => item.id === loggedInUser?.id);

      return {
        fullName: user?.name || loggedInUser?.name || '',
        email: user?.email || loggedInUser?.email || '',
        username: user?.username || loggedInUser?.username || '',
      };
    } catch {
      return { fullName: '', email: '', username: '' };
    }
  });

  const [saveMessage, setSaveMessage] = useState('');
  const [gamePreferences, setGamePreferences] = useState(() => {
    try {
      const loggedInUser = JSON.parse(
        sessionStorage.getItem('emoticoreCurrentUser') || localStorage.getItem('emoticoreRememberedUser') || 'null'
      );
      const savedPreferences = loggedInUser?.id
        ? localStorage.getItem(`emoticoreGamePreferences_${loggedInUser.id}`)
        : null;

      return savedPreferences
        ? JSON.parse(savedPreferences)
        : { difficulty: 'Medium', soundEffects: true };
    } catch {
      return { difficulty: 'Medium', soundEffects: true };
    }
  });
  const [preferencesMessage, setPreferencesMessage] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  // Settings should only be accessible while a user is logged in.
useEffect(() => {
  const checkUser = async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      navigate('/auth', { replace: true });
    } else {
      setCurrentUser(data.user);
    }

    setAuthLoading(false);
  };

  checkUser();
}, [navigate]);

  const handleSavePreferences = () => {
    if (!currentUser?.id) {
      navigate('/auth', { replace: true });
      return;
    }

    localStorage.setItem(
      `emoticoreGamePreferences_${currentUser.id}`,
      JSON.stringify(gamePreferences)
    );
    setPreferencesMessage('Game preferences saved successfully!');
  };

  const handleSaveProfile = () => {
    if (!currentUser?.id) {
      navigate('/auth', { replace: true });
      return;
    }

    const fullName = profile.fullName.trim();
    const email = profile.email.trim().toLowerCase();
    const username = profile.username.trim().toLowerCase();

    if (!fullName || !email || !username) {
      setSaveMessage('Please fill in all profile fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSaveMessage('Please enter a valid email address.');
      return;
    }

    try {
      const users = JSON.parse(localStorage.getItem('emoticoreUsers') || '[]');
      const duplicateUser = users.find(
        (user) =>
          user.id !== currentUser.id &&
          (user.email?.toLowerCase() === email ||
            user.username?.toLowerCase() === username)
      );

      if (duplicateUser) {
        setSaveMessage('This email or username is already registered.');
        return;
      }

      const updatedUsers = users.map((user) =>
        user.id === currentUser.id
          ? { ...user, name: fullName, email, username }
          : user
      );

      // Keep the registered account and active session in sync.
      localStorage.setItem('emoticoreUsers', JSON.stringify(updatedUsers));
      const updatedCurrentUser = {
        ...currentUser,
        name: fullName,
        email,
        username,
      };
      const updatedUserJson = JSON.stringify(updatedCurrentUser);
      if (localStorage.getItem('emoticoreRememberedUser')) {
        localStorage.setItem('emoticoreRememberedUser', updatedUserJson);
      } else {
        sessionStorage.setItem('emoticoreCurrentUser', updatedUserJson);
      }
      setCurrentUser(updatedCurrentUser);
      setProfile({ fullName, email, username });
      setSaveMessage('Profile updated successfully!');
    } catch {
      setSaveMessage('Unable to save your profile. Please try again.');
    }
  };

  const handleChangePassword = () => {
    try {
      const users = JSON.parse(localStorage.getItem('emoticoreUsers') || '[]');
      const index = users.findIndex(user => user.id === currentUser?.id);
      if (index < 0 || users[index].password !== currentPassword) { setPasswordMessage('Current password is incorrect.'); return; }
      if (newPassword.length < 8 || newPassword.length > 16 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9\s]/.test(newPassword) || /\s/.test(newPassword)) { setPasswordMessage('New password must meet all password requirements.'); return; }
      if (newPassword !== confirmNewPassword) { setPasswordMessage('New passwords do not match.'); return; }
      users[index].password = newPassword;
      localStorage.setItem('emoticoreUsers', JSON.stringify(users));
      setCurrentPassword(''); setNewPassword(''); setConfirmNewPassword('');
      setPasswordMessage('Password changed successfully!');
    } catch { setPasswordMessage('Unable to change password. Please try again.'); }
  };

 const handleLogout = async () => {
  try {
    const { error } = await signOut();

    if (error) {
      throw error;
    }

    sessionStorage.removeItem('emoticoreCurrentUser');
    localStorage.removeItem('emoticoreRememberedUser');

    setCurrentUser(null);
    setShowLogoutModal(false);

    navigate('/auth', { replace: true });

  } catch (error) {
    console.error('Logout error:', error);
    alert('Unable to log out. Please try again.');
  }
};

 if (authLoading || !currentUser) {
  return null;
}

  return (
    <main className={`settings-page theme-${theme}`}>
      <header className="settings-navbar">
        <Link to="/" className="settings-brand">
          <span className="settings-brand-icon">♡</span>
          <span>
            <strong>EmotiCore</strong>
            <small>Powered by Emotion. Driven by AI.</small>
          </span>
        </Link>

        <nav className="settings-nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/game-arena">Game Arena</Link>
          <Link to="/analytics">Analytics</Link>
          <Link to="/settings" className="active">Settings</Link>
        </nav>

        <button
          className="settings-theme-toggle"
          onClick={toggleTheme}
          type="button"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <section className="settings-hero">
        <span>⚙ SETTINGS</span>
        <h1>Personalize Your <span>Experience</span></h1>
        <p>Manage your profile, preferences and privacy.</p>
      </section>

      <section className="settings-content">
        <aside className="settings-sidebar">
          {[
            { name: 'Profile', icon: '👤' },
            { name: 'Appearance', icon: '🎨' },
            { name: 'Game Preferences', icon: '🎮' },
            { name: 'Privacy & Camera', icon: '🔒' },
            { name: 'Notifications', icon: '🔔' },
            { name: 'Account', icon: '⚙' }
          ].map((item) => (
            <button
              key={item.name}
              className={activeSection === item.name ? 'active' : ''}
              onClick={() => setActiveSection(item.name)}
              type="button"
            >
              {item.icon} {item.name}
            </button>
          ))}
        </aside>

        <div className="settings-main">

          {/* PROFILE */}
          {activeSection === 'Profile' && (
            <>
              <h2>Profile Settings</h2>
              <p>Manage your personal information.</p>

              <div className="settings-profile-card">
                <div className="settings-avatar">👤</div>
                <div>
                  <h3>Your Profile</h3>
                  <p>Update your profile information.</p>
                  <button type="button">Change Photo</button>
                </div>
              </div>

              <div className="settings-form">
                <label>
                  Full Name
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={profile.fullName}
                    onChange={(e) => {
                      setProfile({ ...profile, fullName: e.target.value });
                      setSaveMessage('');
                    }}
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={profile.email}
                    onChange={(e) => {
                      setProfile({ ...profile, email: e.target.value });
                      setSaveMessage('');
                    }}
                  />
                </label>

                <label>
                  Username
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={profile.username}
                    onChange={(e) => {
                      setProfile({ ...profile, username: e.target.value });
                      setSaveMessage('');
                    }}
                  />
                </label>

                <button
                  className="settings-save-btn"
                  type="button"
                  onClick={handleSaveProfile}
                >
                  Save Changes
                </button>

                {saveMessage && (
                  <p className="settings-success-message">
                    {saveMessage}
                  </p>
                )}
              </div>
            </>
          )}

          {/* APPEARANCE */}
          {activeSection === 'Appearance' && (
            <>
              <h2>Appearance Settings</h2>
              <p>Customize your EmotiCore interface.</p>

              <div className="settings-option-card">
                <div>
                  <h3>Theme Mode</h3>
                  <p>Choose between Light and Dark appearance.</p>
                </div>

                <button
                  className="settings-save-btn"
                  onClick={toggleTheme}
                  type="button"
                >
                  Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
                </button>
              </div>
            </>
          )}

          {/* GAME PREFERENCES */}
      
{activeSection === 'Game Preferences' && (
  <>
    <h2>Game Preferences</h2>
    <p>Customize your gaming experience.</p>

    <div className="settings-option-card">
      <div>
        <h3>Game Difficulty</h3>
        <p>Select your preferred difficulty level.</p>
      </div>

      <select
        className="settings-select"
        value={gamePreferences.difficulty}
        onChange={(e) => {
          setGamePreferences({
            ...gamePreferences,
            difficulty: e.target.value
          });
          setPreferencesMessage('');
        }}
      >
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Hard">Hard</option>
      </select>
    </div>

    <div className="settings-option-card">
      <div>
        <h3>Sound Effects</h3>
        <p>Enable or disable game sounds.</p>
      </div>

      <input
        type="checkbox"
        checked={gamePreferences.soundEffects}
        onChange={(e) => {
          setGamePreferences({
            ...gamePreferences,
            soundEffects: e.target.checked
          });
          setPreferencesMessage('');
        }}
      />
    </div>

    <button
  className="settings-save-btn"
  type="button"
  onClick={handleSavePreferences}
  style={{
    display: 'block',
    margin: '25px auto 0',
    transform: 'translateY(20px)'
  }}
>
  Save Preferences
</button>

    {preferencesMessage && (
      <p className="settings-success-message">
        {preferencesMessage}
      </p>
    )}
  </>
)}


          {/* PRIVACY & CAMERA */}
         
{activeSection === 'Privacy & Camera' && (
  <>
    <h2>Privacy & Camera</h2>
    <p>Manage camera access and privacy information.</p>

    <div className="settings-option-card camera-access-card">
      <div>
        <h3>Camera Access</h3>
        <p>
          Camera permission is requested when a game needs it.
        </p>
        <p className="camera-privacy-note">
          Your camera preview is visible only while the camera is active.
        </p>
      </div>
    </div>

    <div className="settings-camera-preview">
      <h3>Test Your Camera</h3>
      <p>Check whether your camera is working correctly.</p>
      <EmotionMonitor />
    </div>

    <div className="settings-option-card">
      <div>
        <h3>Privacy Policy</h3>
        <p>Learn how EmotiCore handles your privacy.</p>
      </div>
      <Link to="/privacy-policy">
        View Privacy Policy →
      </Link>
    </div>
  </>
)}


          {/* NOTIFICATIONS */}
          {activeSection === 'Notifications' && (
            <>
              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>

              <div className="settings-option-card">
                <div>
                  <h3>Gaming Reminders</h3>
                  <p>Receive reminders about gaming sessions.</p>
                </div>
                <input type="checkbox" defaultChecked />
              </div>

              <div className="settings-option-card">
                <div>
                  <h3>Product Updates</h3>
                  <p>Receive updates about new EmotiCore features.</p>
                </div>
                <input type="checkbox" defaultChecked />
              </div>
            </>
          )}

          {/* ACCOUNT */}
          {activeSection === 'Account' && (
            <>
              <h2>Account Settings</h2>
              <p>Manage your account information and preferences.</p>

              <div className="settings-option-card account-info-card">
                <div>
                  <h3>Account Information</h3>
                  <p>Your saved profile details.</p>
                </div>

                <div className="account-details">
                  <div>
                    <span>Full Name</span>
                    <strong>{profile.fullName || 'Not provided'}</strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{profile.email || 'Not provided'}</strong>
                  </div>

                  <div>
                    <span>Username</span>
                    <strong>{profile.username || 'Not provided'}</strong>
                  </div>
                </div>
              </div>

              <div className="settings-option-card" style={{ display: 'block' }}>
                <h3>Change Password</h3>
                <div className="settings-form">
                  <label>Current Password<input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} /></label>
                  <label>New Password<input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /></label>
                  <label>Confirm New Password<input type="password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} /></label>
                  <button className="settings-save-btn" type="button" onClick={handleChangePassword}>Update Password</button>
                  {passwordMessage && <p className="settings-success-message">{passwordMessage}</p>}
                </div>
              </div>

              <div className="settings-option-card">
                <div>
                  <h3>Sign Out</h3>
                  <p>Log out of your current session.</p>
                </div>

                <button
                  className="settings-save-btn game-preferences-save-btn"
                  type="button"
                  onClick={() => setShowLogoutModal(true)}
                >
                  Sign Out
                </button>
              </div>
            </>
          )}

        </div>
      </section>

      {/* CUSTOM LOGOUT MODAL */}
      {showLogoutModal && (
        <div className="logout-modal-overlay">
          <div className="logout-modal">
            <h2>Log Out?</h2>
            <p>Are you sure you want to log out of EmotiCore?</p>

            <div className="logout-modal-actions">
              <button
                className="logout-cancel-btn"
                type="button"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button
                className="logout-confirm-btn"
                type="button"
                onClick={handleLogout}
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default SettingsPage;
