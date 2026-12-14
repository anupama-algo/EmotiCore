
/* ============================================
   1. IMPORTS
============================================ */

// React Router: navigation and page links.
import { Link, useNavigate } from 'react-router-dom';

// Theme Context: access and update the application theme.
import { useTheme } from '../context/ThemeContext';

// React hooks: component state and side effects.
import { useEffect, useState } from 'react';

// Page-specific styling.
import './SettingsPage.css';

// Camera preview component.
import EmotionMonitor from '../components/EmotionMonitor';

// Authentication service function for signing out.
import { signOut } from '../services/authService';

// Supabase client for authentication.
import { supabase } from '../lib/supabaseClient';


/* ============================================
   2. SETTINGS PAGE COMPONENT
============================================ */

function SettingsPage() {

  // Current theme and function to switch between themes.
  const { theme, toggleTheme } = useTheme();

  // Navigation function for redirecting users.
  const navigate = useNavigate();


  /* ==========================================
     3. COMPONENT STATES
  ========================================== */

  // Controls which settings section is currently visible.
  const [activeSection, setActiveSection] = useState('Profile');


  // Stores the currently authenticated Supabase user.
  const [currentUser, setCurrentUser] = useState(null);

  // Tracks whether the authentication check is still running.
  const [authLoading, setAuthLoading] = useState(true);


  // ------------------------------------------
  // Profile State
  // ------------------------------------------

  // Initializes profile details using browser storage.
  const [profile, setProfile] = useState(() => {
    try {

      // Retrieve the locally stored registered users.
      const users = JSON.parse(
        localStorage.getItem('emoticoreUsers') || '[]'
      );

      // Retrieve the currently logged-in user.
      // sessionStorage is checked first, followed by the
      // remembered user stored in localStorage.
      const loggedInUser = JSON.parse(
        sessionStorage.getItem('emoticoreCurrentUser') ||
        localStorage.getItem('emoticoreRememberedUser') ||
        'null'
      );

      // Find the matching user using the user's ID.
      const user = users.find(
        (item) => item.id === loggedInUser?.id
      );

      // Prepare the profile information.
      return {
        fullName: user?.name || loggedInUser?.name || '',
        email: user?.email || loggedInUser?.email || '',
        username: user?.username || loggedInUser?.username || '',
      };

    } catch {

      // Return empty fields if stored data cannot be parsed.
      return {
        fullName: '',
        email: '',
        username: ''
      };
    }
  });


  // Message displayed after saving profile details.
  const [saveMessage, setSaveMessage] = useState('');


  // ------------------------------------------
  // Game Preferences State
  // ------------------------------------------

  // Load the current user's saved game preferences.
  const [gamePreferences, setGamePreferences] = useState(() => {
    try {

      // Identify the currently logged-in user from browser storage.
      const loggedInUser = JSON.parse(
        sessionStorage.getItem('emoticoreCurrentUser') ||
        localStorage.getItem('emoticoreRememberedUser') ||
        'null'
      );

      // Each user has a separate preferences entry.
      const savedPreferences = loggedInUser?.id
        ? localStorage.getItem(
            `emoticoreGamePreferences_${loggedInUser.id}`
          )
        : null;

      // Load saved preferences or use default values.
      return savedPreferences
        ? JSON.parse(savedPreferences)
        : {
            difficulty: 'Medium',
            soundEffects: true
          };

    } catch {

      // Default preferences if stored data is unavailable.
      return {
        difficulty: 'Medium',
        soundEffects: true
      };
    }
  });

  // Message displayed after saving game preferences.
  const [preferencesMessage, setPreferencesMessage] = useState('');


  // ------------------------------------------
  // Logout Modal State
  // ------------------------------------------

  // Controls the visibility of the logout confirmation modal.
  const [showLogoutModal, setShowLogoutModal] = useState(false);


  // ------------------------------------------
  // Change Password State
  // ------------------------------------------

  // Stores the current password entered by the user.
  const [currentPassword, setCurrentPassword] = useState('');

  // Stores the new password.
  const [newPassword, setNewPassword] = useState('');

  // Stores the confirmation of the new password.
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Displays password validation or success messages.
  const [passwordMessage, setPasswordMessage] = useState('');


  /* ==========================================
     4. AUTHENTICATION CHECK
  ========================================== */

  // Verify that a valid Supabase user is logged in.
  // Users without a valid session are redirected to /auth.
  useEffect(() => {

    const checkUser = async () => {

      // Retrieve the currently authenticated Supabase user.
      const { data, error } = await supabase.auth.getUser();

      // Redirect if authentication fails or no user exists.
      if (error || !data.user) {
        navigate('/auth', { replace: true });
      } else {

        // Store the authenticated user in component state.
        setCurrentUser(data.user);
      }

      // Authentication check has finished.
      setAuthLoading(false);
    };

    // Execute the authentication check.
    checkUser();

  }, [navigate]);


  /* ==========================================
     5. SAVE GAME PREFERENCES
  ========================================== */

  const handleSavePreferences = () => {

    // Make sure a user is logged in.
    if (!currentUser?.id) {
      navigate('/auth', { replace: true });
      return;
    }

    // Save preferences using a user-specific localStorage key.
    localStorage.setItem(
      `emoticoreGamePreferences_${currentUser.id}`,
      JSON.stringify(gamePreferences)
    );

    // Display a success message.
    setPreferencesMessage('Game preferences saved successfully!');
  };


  /* ==========================================
     6. SAVE PROFILE INFORMATION
  ========================================== */

  const handleSaveProfile = () => {

    // A logged-in user is required to save profile details.
    if (!currentUser?.id) {
      navigate('/auth', { replace: true });
      return;
    }

    // Clean up the entered profile values.
    const fullName = profile.fullName.trim();
    const email = profile.email.trim().toLowerCase();
    const username = profile.username.trim().toLowerCase();


    // ------------------------------------------
    // Step 1: Check required fields
    // ------------------------------------------

    if (!fullName || !email || !username) {
      setSaveMessage('Please fill in all profile fields.');
      return;
    }


    // ------------------------------------------
    // Step 2: Validate email format
    // ------------------------------------------

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSaveMessage('Please enter a valid email address.');
      return;
    }


    // ------------------------------------------
    // Step 3: Check for duplicate email/username
    // ------------------------------------------

    try {

      // Retrieve the locally stored registered users.
      const users = JSON.parse(
        localStorage.getItem('emoticoreUsers') || '[]'
      );

      // Check whether another user already uses this email
      // address or username.
      const duplicateUser = users.find(
        (user) =>
          user.id !== currentUser.id &&
          (
            user.email?.toLowerCase() === email ||
            user.username?.toLowerCase() === username
          )
      );

      // Stop if a duplicate account is found.
      if (duplicateUser) {
        setSaveMessage(
          'This email or username is already registered.'
        );
        return;
      }


      // ------------------------------------------
      // Step 4: Update the registered users list
      // ------------------------------------------

      const updatedUsers = users.map((user) =>
        user.id === currentUser.id
          ? {
              ...user,
              name: fullName,
              email,
              username
            }
          : user
      );


      // Keep the registered account and active session in sync.

      // Save the updated registered users list.
      localStorage.setItem(
        'emoticoreUsers',
        JSON.stringify(updatedUsers)
      );


      // Prepare the updated current user object.
      const updatedCurrentUser = {
        ...currentUser,
        name: fullName,
        email,
        username,
      };

      // Convert the updated user object into JSON.
      const updatedUserJson = JSON.stringify(updatedCurrentUser);


      // Update the correct browser storage based on login mode.
      if (localStorage.getItem('emoticoreRememberedUser')) {

        // Remembered login: update localStorage.
        localStorage.setItem(
          'emoticoreRememberedUser',
          updatedUserJson
        );

      } else {

        // Regular login: update sessionStorage.
        sessionStorage.setItem(
          'emoticoreCurrentUser',
          updatedUserJson
        );
      }


      // Update React state so the UI reflects the new details.
      setCurrentUser(updatedCurrentUser);
      setProfile({ fullName, email, username });

      // Display success message.
      setSaveMessage('Profile updated successfully!');

    } catch {

      // Handle errors while reading or writing browser storage.
      setSaveMessage(
        'Unable to save your profile. Please try again.'
      );
    }
  };


  /* ==========================================
     7. CHANGE PASSWORD
  ========================================== */

  const handleChangePassword = () => {

    try {

      // Retrieve registered users from localStorage.
      const users = JSON.parse(
        localStorage.getItem('emoticoreUsers') || '[]'
      );

      // Find the currently logged-in user's record.
      const index = users.findIndex(
        user => user.id === currentUser?.id
      );


      // ------------------------------------------
      // Step 1: Verify the current password
      // ------------------------------------------

      if (
        index < 0 ||
        users[index].password !== currentPassword
      ) {
        setPasswordMessage('Current password is incorrect.');
        return;
      }


      // ------------------------------------------
      // Step 2: Validate the new password
      // ------------------------------------------

      // Requirements:
      // - 8 to 16 characters
      // - At least one uppercase letter
      // - At least one lowercase letter
      // - At least one number
      // - At least one special character
      // - No whitespace

      if (
        newPassword.length < 8 ||
        newPassword.length > 16 ||
        !/[A-Z]/.test(newPassword) ||
        !/[a-z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword) ||
        !/[^A-Za-z0-9\s]/.test(newPassword) ||
        /\s/.test(newPassword)
      ) {
        setPasswordMessage(
          'New password must meet all password requirements.'
        );
        return;
      }


      // ------------------------------------------
      // Step 3: Confirm the new password
      // ------------------------------------------

      if (newPassword !== confirmNewPassword) {
        setPasswordMessage('New passwords do not match.');
        return;
      }


      // ------------------------------------------
      // Step 4: Save the new password
      // ------------------------------------------

      users[index].password = newPassword;

      // Update the registered users list in localStorage.
      localStorage.setItem(
        'emoticoreUsers',
        JSON.stringify(users)
      );


      // Clear the password fields after a successful update.
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

      // Display success message.
      setPasswordMessage('Password changed successfully!');

    } catch {

      // Handle errors during password update.
      setPasswordMessage(
        'Unable to change password. Please try again.'
      );
    }
  };


  /* ==========================================
     8. LOGOUT HANDLER
  ========================================== */

  const handleLogout = async () => {

    try {

      // Call the authentication service to sign out.
      const { error } = await signOut();

      // Throw the error if Supabase sign-out fails.
      if (error) {
        throw error;
      }


      // Remove locally stored login information.
      sessionStorage.removeItem('emoticoreCurrentUser');
      localStorage.removeItem('emoticoreRememberedUser');


      // Clear the current user and close the modal.
      setCurrentUser(null);
      setShowLogoutModal(false);

      // Redirect to the authentication page.
      navigate('/auth', { replace: true });

    } catch (error) {

      // Log the error for debugging.
      console.error('Logout error:', error);

      // Show an error message to the user.
      alert('Unable to log out. Please try again.');
    }
  };


  /* ==========================================
     9. AUTHENTICATION LOADING CHECK
  ========================================== */

  // Do not render the settings page while authentication
  // is being checked or when there is no authenticated user.
  if (authLoading || !currentUser) {
    return null;
  }


  /* ==========================================
     10. SETTINGS PAGE UI
  ========================================== */

  return (
    <main className={`settings-page theme-${theme}`}>

      {/* --------------------------------------
          NAVBAR
      -------------------------------------- */}

      <header className="settings-navbar">

        {/* Brand logo and home navigation */}
        <Link to="/" className="settings-brand">
          <span className="settings-brand-icon">♡</span>

          <span>
            <strong>EmotiCore</strong>
            <small>Powered by Emotion. Driven by AI.</small>
          </span>
        </Link>


        {/* Main navigation links */}
        <nav className="settings-nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/game-arena">Game Arena</Link>
          <Link to="/analytics">Analytics</Link>
          <Link to="/settings" className="active">Settings</Link>
        </nav>


        {/* Quick theme toggle */}
        <button
          className="settings-theme-toggle"
          onClick={toggleTheme}
          type="button"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

      </header>


      {/* --------------------------------------
          HERO SECTION
      -------------------------------------- */}

      <section className="settings-hero">
        <span>⚙ SETTINGS</span>

        <h1>
          Personalize Your <span>Experience</span>
        </h1>

        <p>
          Manage your profile, preferences and privacy.
        </p>
      </section>


      {/* --------------------------------------
          MAIN SETTINGS LAYOUT
      -------------------------------------- */}

      <section className="settings-content">


        {/* ======================================
            SIDEBAR NAVIGATION
        ====================================== */}

        <aside className="settings-sidebar">

          {/* Each sidebar button selects a settings section. */}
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

              // Highlight the currently selected section.
              className={activeSection === item.name ? 'active' : ''}

              // Update the selected section on click.
              onClick={() => setActiveSection(item.name)}

              type="button"
            >
              {item.icon} {item.name}
            </button>

          ))}

        </aside>


        {/* ======================================
            MAIN SETTINGS PANEL
        ====================================== */}

        <div className="settings-main">


          {/* ====================================
              11. PROFILE SECTION
          ==================================== */}

          {activeSection === 'Profile' && (
            <>

              <h2>Profile Settings</h2>
              <p>Manage your personal information.</p>


              {/* Profile avatar and photo option */}
              <div className="settings-profile-card">

                <div className="settings-avatar">👤</div>

                <div>
                  <h3>Your Profile</h3>
                  <p>Update your profile information.</p>

                  <button type="button">
                    Change Photo
                  </button>
                </div>

              </div>


              {/* Profile form */}
              <div className="settings-form">

                {/* Full name input */}
                <label>
                  Full Name

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={profile.fullName}

                    onChange={(e) => {
                      setProfile({
                        ...profile,
                        fullName: e.target.value
                      });

                      // Clear the previous save message.
                      setSaveMessage('');
                    }}
                  />
                </label>


                {/* Email input */}
                <label>
                  Email Address

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={profile.email}

                    onChange={(e) => {
                      setProfile({
                        ...profile,
                        email: e.target.value
                      });

                      setSaveMessage('');
                    }}
                  />
                </label>


                {/* Username input */}
                <label>
                  Username

                  <input
                    type="text"
                    placeholder="Enter username"
                    value={profile.username}

                    onChange={(e) => {
                      setProfile({
                        ...profile,
                        username: e.target.value
                      });

                      setSaveMessage('');
                    }}
                  />
                </label>


                {/* Save profile button */}
                <button
                  className="settings-save-btn"
                  type="button"
                  onClick={handleSaveProfile}
                >
                  Save Changes
                </button>


                {/* Profile success or error message */}
                {saveMessage && (
                  <p className="settings-success-message">
                    {saveMessage}
                  </p>
                )}

              </div>

            </>
          )}


          {/* ====================================
              12. APPEARANCE SECTION
          ==================================== */}

          {activeSection === 'Appearance' && (
            <>

              <h2>Appearance Settings</h2>
              <p>Customize your EmotiCore interface.</p>


              {/* Theme selection card */}
              <div className="settings-option-card">

                <div>
                  <h3>Theme Mode</h3>
                  <p>Choose between Light and Dark appearance.</p>
                </div>


                {/* Toggle between Light and Dark themes */}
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


          {/* ====================================
              13. GAME PREFERENCES SECTION
          ==================================== */}

          {activeSection === 'Game Preferences' && (
            <>

              <h2>Game Preferences</h2>
              <p>Customize your gaming experience.</p>


              {/* Difficulty selection */}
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

                    // Clear the previous preferences message.
                    setPreferencesMessage('');
                  }}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>

              </div>


              {/* Sound effects preference */}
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


              {/* Save game preferences */}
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


              {/* Preferences success message */}
              {preferencesMessage && (
                <p className="settings-success-message">
                  {preferencesMessage}
                </p>
              )}

            </>
          )}


          {/* ====================================
              14. PRIVACY & CAMERA SECTION
          ==================================== */}

          {activeSection === 'Privacy & Camera' && (
            <>

              <h2>Privacy & Camera</h2>
              <p>Manage camera access and privacy information.</p>


              {/* Camera permission information */}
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


              {/* Camera preview component */}
              <div className="settings-camera-preview">

                <h3>Test Your Camera</h3>
                <p>Check whether your camera is working correctly.</p>

                <EmotionMonitor />

              </div>


              {/* Link to the Privacy Policy page */}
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


          {/* ====================================
              15. NOTIFICATIONS SECTION
          ==================================== */}

          {activeSection === 'Notifications' && (
            <>

              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>


              {/* Gaming reminder preference */}
              <div className="settings-option-card">

                <div>
                  <h3>Gaming Reminders</h3>
                  <p>Receive reminders about gaming sessions.</p>
                </div>

                <input
                  type="checkbox"
                  defaultChecked
                />

              </div>


              {/* Product update preference */}
              <div className="settings-option-card">

                <div>
                  <h3>Product Updates</h3>
                  <p>Receive updates about new EmotiCore features.</p>
                </div>

                <input
                  type="checkbox"
                  defaultChecked
                />

              </div>

            </>
          )}


          {/* ====================================
              16. ACCOUNT SECTION
          ==================================== */}

          {activeSection === 'Account' && (
            <>

              <h2>Account Settings</h2>
              <p>Manage your account information and preferences.</p>


              {/* --------------------------------
                  Account Information Card
              -------------------------------- */}

              <div className="settings-option-card account-info-card">

                <div>
                  <h3>Account Information</h3>
                  <p>Your saved profile details.</p>
                </div>


                {/* Display the current profile information */}
                <div className="account-details">

                  <div>
                    <span>Full Name</span>
                    <strong>
                      {profile.fullName || 'Not provided'}
                    </strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>
                      {profile.email || 'Not provided'}
                    </strong>
                  </div>

                  <div>
                    <span>Username</span>
                    <strong>
                      {profile.username || 'Not provided'}
                    </strong>
                  </div>

                </div>

              </div>


              {/* --------------------------------
                  Change Password Card
              -------------------------------- */}

              <div
                className="settings-option-card"
                style={{ display: 'block' }}
              >

                <h3>Change Password</h3>

                <div className="settings-form">

                  {/* Current password */}
                  <label>
                    Current Password

                    <input
                      type="password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                    />
                  </label>


                  {/* New password */}
                  <label>
                    New Password

                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                    />
                  </label>


                  {/* Confirm new password */}
                  <label>
                    Confirm New Password

                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={e => setConfirmNewPassword(e.target.value)}
                    />
                  </label>


                  {/* Update password button */}
                  <button
                    className="settings-save-btn"
                    type="button"
                    onClick={handleChangePassword}
                  >
                    Update Password
                  </button>


                  {/* Password validation or success message */}
                  {passwordMessage && (
                    <p className="settings-success-message">
                      {passwordMessage}
                    </p>
                  )}

                </div>

              </div>


              {/* --------------------------------
                  Sign Out Card
              -------------------------------- */}

              <div className="settings-option-card">

                <div>
                  <h3>Sign Out</h3>
                  <p>Log out of your current session.</p>
                </div>


                {/* Open the logout confirmation modal */}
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


      {/* ======================================
          17. LOGOUT CONFIRMATION MODAL
      ====================================== */}

      {showLogoutModal && (

        // Overlay behind the confirmation dialog.
        <div className="logout-modal-overlay">

          <div className="logout-modal">

            <h2>Log Out?</h2>

            <p>
              Are you sure you want to log out of EmotiCore?
            </p>


            <div className="logout-modal-actions">

              {/* Cancel logout and close the modal */}
              <button
                className="logout-cancel-btn"
                type="button"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>


              {/* Confirm logout */}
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


/* ============================================
   18. EXPORT COMPONENT
============================================ */

export default SettingsPage;
