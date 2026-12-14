
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React state, routing utilities, authentication
   services, Navbar and component styling.
===================================================== */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './Auth.css';
import { Navbar } from "./Home.jsx";
import { signUp, signIn, resetPassword } from "../services/authService";


/* =====================================================
   2. AUTHENTICATION PAGE DATA
   -----------------------------------------------------
   Static data used to display feature cards and
   testimonials on the authentication page.
===================================================== */


/* -----------------------------------------------------
   2.1 AUTH FEATURES
   -----------------------------------------------------
   Contains the features displayed in JourneyCard.
----------------------------------------------------- */

const features = [
  {
    icon: '♧',
    title: 'Emotion Tracking',
    description: 'Real-time emotion analysis & insights',
    color: 'blue'
  },
  {
    icon: '🎮',
    title: 'Adaptive Gameplay',
    description: 'Games adjust to match your state',
    color: 'purple'
  },
  {
    icon: '✿',
    title: 'Personalized Recommendations',
    description: 'AI suggests the best for you',
    color: 'pink'
  },
  {
    icon: '★',
    title: 'Progress & Achievements',
    description: 'Track, achieve and level up',
    color: 'orange'
  },
];


/* -----------------------------------------------------
   2.2 TESTIMONIAL DATA
   -----------------------------------------------------
   Stores sample user testimonials displayed in the
   TestimonialBanner component.
----------------------------------------------------- */

const testimonials = [
  {
    quote: 'EmotiCore feels like it was built just for me. The games adapt perfectly to how I feel!',
    author: 'Alex, EmotiCore Player'
  },
  {
    quote: 'I love how the gaming experience changes with my mood. Every session feels different!',
    author: 'Sam, EmotiCore Player'
  },
  {
    quote: 'A fresh way to play games while understanding my focus and emotions.',
    author: 'Jamie, EmotiCore Player'
  },
  {
    quote: 'The personalized experience makes every gaming session more enjoyable.',
    author: 'Taylor, EmotiCore Player'
  },
];


/* =====================================================
   3. GAMING ILLUSTRATION COMPONENT
   -----------------------------------------------------
   Displays the gaming illustration on the left side
   of the authentication page.
===================================================== */

function GamingIllustration() {

  return (
    <div className="auth-illustration auth-illustration-image">

      <img
        src="/emoticore-gaming.png"
        alt="EmotiCore emotion-adaptive gaming controller with glowing brain"
      />

    </div>
  );
}


/* =====================================================
   4. LOGIN AND SIGNUP FORM COMPONENT
   -----------------------------------------------------
   Handles the main authentication functionality:

   - Login and signup forms
   - Form field states
   - Input validation
   - Password requirements
   - Supabase authentication
   - Forgot password functionality
===================================================== */

function LoginForm({ activeTab, setActiveTab }) {

  /* ---------------------------------------------------
     4.1 NAVIGATION AND FORM STATES
     ---------------------------------------------------
     navigate: Redirects users after authentication.
     Other states control password visibility,
     remember-me option and forgot-password form.
  --------------------------------------------------- */

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');


  /* ---------------------------------------------------
     4.2 FORM INPUT STATES
     ---------------------------------------------------
     Maintains separate login and signup email/password
     values so switching tabs does not mix their inputs.
  --------------------------------------------------- */

  const [name, setName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [signupEmail, setSignupEmail] = useState('');

  const email = activeTab === 'login' ? loginEmail : signupEmail;

  const [username, setUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');


  /* ---------------------------------------------------
     4.3 FORM FEEDBACK STATES
     ---------------------------------------------------
     message: Displays success or error messages.
     messageType: Determines the message styling.
     fieldErrors: Stores individual input errors.
     submitted: Tracks whether the form was submitted.
  --------------------------------------------------- */

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);


  /* ---------------------------------------------------
     4.4 ACTIVE PASSWORD
     ---------------------------------------------------
     Selects the password belonging to the currently
     active login or signup tab.
  --------------------------------------------------- */

  const password = activeTab === 'login'
    ? loginPassword
    : signupPassword;


  /* ---------------------------------------------------
     4.5 PASSWORD REQUIREMENTS
     ---------------------------------------------------
     Defines six password validation rules for signup.
     Each rule stores its label and validation result.
  --------------------------------------------------- */

  const passwordRules = [
    { label: '8–16 characters', valid: password.length >= 8 && password.length <= 16 },
    { label: 'At least one uppercase letter (A–Z)', valid: /[A-Z]/.test(password) },
    { label: 'At least one lowercase letter (a–z)', valid: /[a-z]/.test(password) },
    { label: 'At least one number (0–9)', valid: /[0-9]/.test(password) },
    { label: 'At least one special character', valid: /[^A-Za-z0-9\s]/.test(password) },
    { label: 'No spaces', valid: password.length > 0 && !/\s/.test(password) },
  ];

  // Counts how many password requirements are satisfied.
  const validPasswordRules = passwordRules.filter(rule => rule.valid).length;


  /* ===================================================
     5. FORM HELPER FUNCTIONS
     -----------------------------------------------------
     Contains reusable functions for tab switching,
     messages, input validation and input updates.
  =================================================== */


  /* ---------------------------------------------------
     5.1 SWITCH LOGIN / SIGNUP TAB
     ---------------------------------------------------
     Changes the active form and resets temporary
     validation and feedback information.
  --------------------------------------------------- */

  function switchTab(tab) {
    setActiveTab(tab);
    setMessage('');
    setMessageType('');
    setFieldErrors({});
    setSubmitted(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
  }


  /* ---------------------------------------------------
     5.2 DISPLAY FORM MESSAGE
     ---------------------------------------------------
     Shows a message with its corresponding type.
     Default message type is error.
  --------------------------------------------------- */

  function showFormMessage(text, type = 'error') {
    setMessage(text);
    setMessageType(type);
  }


  /* ---------------------------------------------------
     5.3 VALIDATE FORM FIELDS
     ---------------------------------------------------
     Checks the values of name, email, username,
     password and confirm password.
     Returns an error message when validation fails.
  --------------------------------------------------- */

  function validateField(field, value) {
    const text = String(value ?? '').trim();

    switch (field) {

      case 'name':
        return text ? '' : 'Full Name is required.';

      case 'email':

        if (!text) return activeTab === 'login'
          ? 'Email or Username is required.'
          : 'Email Address is required.';

        if (
          activeTab === 'signup' &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
        ) {
          return 'Please enter a valid email address.';
        }

        return '';

      case 'username':

        if (!text) return 'Username is required.';

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(text)) {
          return 'Username must be 3–20 characters and contain only letters, numbers or underscores.';
        }

        return '';

      case 'password':

        if (!value) return 'Password is required.';

        if (activeTab === 'signup' && !passwordRules.every(rule => rule.valid)) {
          return 'Please meet all password requirements.';
        }

        return '';

      case 'confirmPassword':

        if (!value) return 'Please confirm your password.';

        if (value !== signupPassword) return 'Passwords do not match.';

        return '';

      default:
        return '';
    }
  }


  /* ===================================================
     6. AUTHENTICATION FORM SUBMISSION
     -----------------------------------------------------
     Validates form inputs and calls the appropriate
     authentication service for login or signup.
  =================================================== */

  async function handleSubmit(event) {

    // Prevent the browser's default form submission.
    event.preventDefault();


    /* -------------------------------------------------
       6.1 SELECT REQUIRED FIELDS
       -------------------------------------------------
       Signup requires all account details.
       Login requires only email and password.
    ------------------------------------------------- */

    const fields = activeTab === 'signup'
      ? ['name', 'email', 'username', 'password', 'confirmPassword']
      : ['email', 'password'];


    /* Collect current form values for validation. */
    const values = { name, email, username, password, confirmPassword };

    const errors = {};


    /* Validate every required field. */
    fields.forEach((field) => {
      const error = validateField(field, values[field]);

      if (error) errors[field] = error;
    });


    /* Update validation and submission states. */
    setFieldErrors(errors);
    setSubmitted(true);
    setMessage('');
    setMessageType('');


    /* Stop submission if validation errors exist. */
    if (Object.keys(errors).length > 0) {
      showFormMessage('Please correct the highlighted fields.');
      return;
    }


    /* -------------------------------------------------
       6.2 CALL AUTHENTICATION SERVICE
       -------------------------------------------------
       Calls signUp() for new accounts or signIn()
       for existing users.
    ------------------------------------------------- */

    try {

      if (activeTab === 'signup') {

        // Create a new user account.
        const { data, error } = await signUp(
          signupEmail.trim().toLowerCase(),
          signupPassword,
          name.trim(),
          username.trim().toLowerCase()
        );

        if (error) throw error;


        /* Handle successful signup */
        if (data?.session) {

          showFormMessage('Account created successfully! Redirecting...', 'success');

          navigate('/dashboard');

        } else {

          showFormMessage(
            'Account created! Please check your email to verify your account.',
            'success'
          );

        }

        return;
      }


      /* Login existing user */
      const { error } = await signIn(loginEmail.trim().toLowerCase(), loginPassword);

      if (error) throw error;

      showFormMessage('Login successful! Redirecting...', 'success');

      navigate('/dashboard');

    } catch (error) {

      // Log authentication errors and display feedback.
      console.error('Authentication error:', error);

      showFormMessage(error.message || 'Authentication failed. Please try again.');
    }
  }


  /* ===================================================
     7. FORGOT PASSWORD FUNCTIONALITY
     -----------------------------------------------------
     Validates the registered email and requests a
     password reset link through the auth service.
  =================================================== */

  async function handleForgotPassword(event) {

    event.preventDefault();

    // Normalize the email address before submitting.
    const emailToReset = resetEmail.trim().toLowerCase();


    /* Validate reset email */
    if (!emailToReset || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailToReset)) {
      showFormMessage('Please enter a valid email address.');
      return;
    }


    try {

      // Request password reset email.
      const { error } = await resetPassword(emailToReset);

      if (error) throw error;

      // Clear the reset form after successful request.
      setShowForgotPassword(false);
      setResetEmail('');

      showFormMessage('Password reset link sent! Please check your email.', 'success');

    } catch (error) {

      console.error('Password reset error:', error);

      showFormMessage(error.message || 'Unable to send password reset email.');
    }
  }


  /* ===================================================
     8. INPUT UPDATE HELPER
     -----------------------------------------------------
     Updates a selected form field and revalidates it
     when the user has already submitted the form.
  =================================================== */

  function updateField(field, value, setter) {

    // Update the corresponding input state.
    setter(value);


    // Revalidate fields after the first submission.
    if (submitted) {

      setFieldErrors(previous => ({
        ...previous,

        [field]: validateField(field, value),

        /* Recheck confirm password when signup password changes. */
        ...(field === 'password' && activeTab === 'signup'
          ? {
              confirmPassword: confirmPassword
                ? (value === confirmPassword ? '' : 'Passwords do not match.')
                : ''
            }
          : {}),
      }));
    }
  }


  /* ===================================================
     9. LOGIN / SIGNUP FORM USER INTERFACE
     -----------------------------------------------------
     Displays the appropriate form depending on
     the currently selected authentication tab.
  =================================================== */

  return (
    <section className="auth-form-card">


      {/* -------------------------------------------------
         9.1 LOGIN AND SIGNUP TABS
         -------------------------------------------------
         Allows users to switch between authentication
         and account creation forms.
      ------------------------------------------------- */}

      <div className="auth-tabs">

        <button
          type="button"
          className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
          onClick={() => switchTab('login')}
        >
          <span className="auth-tab-icon">♙</span> Login
        </button>

        <button
          type="button"
          className={`auth-tab ${activeTab === 'signup' ? 'active' : ''}`}
          onClick={() => switchTab('signup')}
        >
          <span className="auth-tab-icon">♧</span> Sign Up
        </button>

      </div>


      {/* -------------------------------------------------
         9.2 FORM HEADING
         -------------------------------------------------
         Displays different heading and description
         depending on the active authentication tab.
      ------------------------------------------------- */}

      <div className="auth-form-heading">

        <h2>
          {activeTab === 'login' ? 'Welcome back! 👋' : 'Create Your Account ✨'}
        </h2>

        <p>
          {activeTab === 'login'
            ? 'Login to access your EmotiCore dashboard'
            : 'Create an account for your personalized gaming journey'}
        </p>

      </div>


      {/* -------------------------------------------------
         9.3 MAIN AUTHENTICATION FORM
         -------------------------------------------------
         Renders login or signup input fields and
         submits their values through handleSubmit.
      ------------------------------------------------- */}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>


        {/* Full name, email and username are signup-only fields. */}
        {activeTab === 'signup' && (
          <>

            {/* Full name input */}
            <label className={`auth-input-wrap ${fieldErrors.name ? 'input-error' : ''}`}>

              <span className="auth-input-icon">♙</span>

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => updateField('name', e.target.value, setName)}
                autoComplete="name"
              />

            </label>

            {fieldErrors.name && (
              <p className="auth-field-error">{fieldErrors.name}</p>
            )}


            {/* Signup email input */}
            <label className={`auth-input-wrap ${fieldErrors.email ? 'input-error' : ''}`}>

              <span className="auth-input-icon">✉</span>

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={e =>
                  updateField(
                    'email',
                    e.target.value,
                    activeTab === 'login' ? setLoginEmail : setSignupEmail
                  )
                }
                autoComplete="email"
              />

            </label>

            {fieldErrors.email && (
              <p className="auth-field-error">{fieldErrors.email}</p>
            )}


            {/* Username input */}
            <label className={`auth-input-wrap ${fieldErrors.username ? 'input-error' : ''}`}>

              <span className="auth-input-icon">♙</span>

              <input
                type="text"
                placeholder="Choose a Username"
                value={username}
                onChange={e => updateField('username', e.target.value, setUsername)}
                autoComplete="username"
                minLength={3}
                maxLength={20}
              />

            </label>

            {fieldErrors.username && (
              <p className="auth-field-error">{fieldErrors.username}</p>
            )}

          </>
        )}


        {/* Login-only email input */}
        {activeTab === 'login' && (
          <>

            <label className={`auth-input-wrap ${fieldErrors.email ? 'input-error' : ''}`}>

              <span className="auth-input-icon">✉</span>

              <input
                type="text"
                placeholder="Email Address"
                value={loginEmail}
                onChange={e => updateField('email', e.target.value, setLoginEmail)}
                autoComplete="username"
              />

            </label>

            {fieldErrors.email && (
              <p className="auth-field-error">{fieldErrors.email}</p>
            )}

          </>
        )}


        {/* -------------------------------------------------
           9.4 PASSWORD INPUT
           -------------------------------------------------
           Displays the password field with a visibility
           toggle and active-tab-specific requirements.
        ------------------------------------------------- */}

        <label className={`auth-input-wrap ${fieldErrors.password ? 'input-error' : ''}`}>

          <span className="auth-input-icon">♙</span>

          <input
            type={showPassword ? 'text' : 'password'}
            placeholder={activeTab === 'signup' ? 'Create Password' : 'Password'}
            value={activeTab === 'login' ? loginPassword : signupPassword}
            onChange={e => {
              if (activeTab === 'login') {
                updateField('password', e.target.value, setLoginPassword);
              } else {
                updateField('password', e.target.value, setSignupPassword);
              }
            }}
            autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
            minLength={activeTab === 'signup' ? 8 : undefined}
            maxLength={activeTab === 'signup' ? 16 : undefined}
          />


          {/* Show or hide password */}
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword(previous => !previous)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '◉' : '◎'}
          </button>

        </label>

        {fieldErrors.password && (
          <p className="auth-field-error">{fieldErrors.password}</p>
        )}


        {/* -------------------------------------------------
           9.5 SIGNUP PASSWORD REQUIREMENTS
           -------------------------------------------------
           Displays the six password rules, their status
           and the password strength progress indicator.
        ------------------------------------------------- */}

        {activeTab === 'signup' && (
          <>

            <div className="auth-password-rules">

              <div className="auth-password-rules-heading">

                <strong>Password Requirements</strong>

                <span>{validPasswordRules}/6 completed</span>

              </div>


              {/* Password strength progress bar */}
              <div className="auth-password-strength">

                <span
                  className={`auth-password-strength-fill strength-${validPasswordRules}`}
                  style={{ width: `${(validPasswordRules / 6) * 100}%` }}
                />

              </div>


              {/* Display individual password requirements */}
              <div className="auth-password-checklist">

                {passwordRules.map(rule => (

                  <div
                    key={rule.label}
                    className={`auth-password-rule ${rule.valid ? 'valid' : ''}`}
                  >
                    <span>{rule.valid ? '✓' : '○'}</span>
                    {rule.label}
                  </div>

                ))}

              </div>

            </div>


            {/* Confirm password input */}
            <label className={`auth-input-wrap ${fieldErrors.confirmPassword ? 'input-error' : ''}`}>

              <span className="auth-input-icon">♙</span>

              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => updateField('confirmPassword', e.target.value, setConfirmPassword)}
                autoComplete="new-password"
              />


              {/* Show or hide confirmation password */}
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowConfirmPassword(previous => !previous)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? '◉' : '◎'}
              </button>

            </label>


            {fieldErrors.confirmPassword && (
              <p className="auth-field-error">{fieldErrors.confirmPassword}</p>
            )}


            {/* Display whether both passwords match */}
            {confirmPassword && (
              <p className={`auth-match-message ${password === confirmPassword ? 'valid' : ''}`}>
                {password === confirmPassword
                  ? '✓ Passwords match'
                  : 'Passwords do not match'}
              </p>
            )}

          </>
        )}


        {/* -------------------------------------------------
           9.6 LOGIN FORM OPTIONS
           -------------------------------------------------
           Displays Remember Me and Forgot Password
           options only when the login tab is active.
        ------------------------------------------------- */}

        {activeTab === 'login' && (

          <div className="auth-form-options">

            <label className="auth-remember">

              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
              />

              <span>Remember Me</span>

            </label>


            <button
              type="button"
              className="auth-text-button"
              onClick={() => {
                setShowForgotPassword(true);
                setMessage('');
                setMessageType('');
              }}
            >
              Forgot Password?
            </button>

          </div>

        )}


        {/* -------------------------------------------------
           9.7 FORM FEEDBACK MESSAGE
           -------------------------------------------------
           Displays validation, success or error messages.
        ------------------------------------------------- */}

        {message && (
          <p
            className={`auth-form-message ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        )}


        {/* Main login or signup submission button */}
        <button type="submit" className="auth-submit-button">

          {activeTab === 'login' ? 'Login to EmotiCore' : 'Create My Account'}

          <span>→</span>

        </button>

      </form>


      {/* -------------------------------------------------
         9.8 FORGOT PASSWORD FORM
         -------------------------------------------------
         Displays a separate form for requesting a
         password reset email.
      ------------------------------------------------- */}

      {showForgotPassword && (

        <form className="auth-form" onSubmit={handleForgotPassword}>

          <h3>Reset Password</h3>

          <p>Enter your registered email to receive a password reset link.</p>


          <label className="auth-input-wrap">

            <input
              type="email"
              placeholder="Registered email"
              value={resetEmail}
              onChange={e => setResetEmail(e.target.value)}
              required
            />

          </label>


          <button className="auth-submit-button" type="submit">
            Send Reset Link →
          </button>


          <button
            className="auth-text-button"
            type="button"
            onClick={() => setShowForgotPassword(false)}
          >
            Back to Login
          </button>

        </form>

      )}


      {/* -------------------------------------------------
         9.9 SOCIAL LOGIN OPTIONS
         -------------------------------------------------
         Displays Google, Discord and Apple login
         buttons with informational messages.
      ------------------------------------------------- */}

      <div className="auth-divider">

        <span />

        <p>or continue with</p>

        <span />

      </div>


      <div className="auth-social-buttons">

        <button
          type="button"
          onClick={() => showFormMessage('Google login needs to be connected.', 'info')}
        >
          <span className="auth-google-icon">G</span> Google
        </button>

        <button
          type="button"
          onClick={() => showFormMessage('Discord login needs to be connected.', 'info')}
        >
          <span className="auth-discord-icon">●</span> Discord
        </button>

        <button
          type="button"
          onClick={() => showFormMessage('Apple login needs to be connected.', 'info')}
        >
          <span className="auth-apple-icon"></span> Apple
        </button>

      </div>

    </section>
  );
}


/* =====================================================
   10. JOURNEY CARD COMPONENT
   -----------------------------------------------------
   Displays EmotiCore's main features as informational
   cards on the authentication page.
===================================================== */

function JourneyCard() {

  return (
    <section className="auth-journey-card">

      <h3>Your Journey, Powered by AI</h3>

      <div className="auth-feature-grid">

        {/* Generate one feature card for each feature */}
        {features.map((feature) => (

          <article className="auth-feature" key={feature.title}>

            <div className={`auth-feature-icon ${feature.color}`}>
              {feature.icon}
            </div>

            <h4>{feature.title}</h4>

            <p>{feature.description}</p>

          </article>

        ))}

      </div>

    </section>
  );
}


/* =====================================================
   11. SECURITY CARD COMPONENT
   -----------------------------------------------------
   Displays security and privacy-related information
   on the authentication page.
===================================================== */

function SecurityCard() {

  return (
    <section className="auth-security-card">

      <div className="auth-security-icon">♙</div>

      <div className="auth-security-content">

        <h3>Secure &amp; Private</h3>

        <p>Your data is encrypted and never shared. 100% private &amp; secure.</p>

        <div className="auth-security-badges">

          <span>◈ End-to-End Encrypted</span>

          <span>♧ You're in Control</span>

        </div>

      </div>

    </section>
  );
}


/* =====================================================
   12. TESTIMONIAL BANNER COMPONENT
   -----------------------------------------------------
   Displays user testimonials with selectable navigation
   dots and a Create Account button.
===================================================== */

function TestimonialBanner({ onCreateAccount }) {

  /* Stores the currently selected testimonial index. */
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  /* Retrieves the selected testimonial from the array. */
  const testimonial = testimonials[activeTestimonial];


  return (
    <section className="auth-testimonial-banner">

      <div className="auth-testimonial-avatar">🧑🏻‍💻</div>


      <div className="auth-testimonial-copy">

        {/* Currently selected testimonial */}
        <p>"{testimonial.quote}"</p>

        <strong>— {testimonial.author}</strong>


        {/* Navigation dots for switching testimonials */}
        <div className="auth-testimonial-dots">

          {testimonials.map((item, index) => (

            <button
              key={item.author}
              type="button"
              aria-label={`Show testimonial ${index + 1}`}
              className={activeTestimonial === index ? 'active' : ''}
              onClick={() => setActiveTestimonial(index)}
            />

          ))}

        </div>

      </div>


      {/* Calls the parent signup handler */}
      <button
        type="button"
        className="auth-create-button"
        onClick={onCreateAccount}
      >
        ♙ Create New Account
      </button>


      {/* Community information */}
      <div className="auth-community">

        <div className="auth-community-avatars">
          <span>👩🏻</span>
          <span>👨🏽</span>
          <span>👩🏾</span>
          <span>🧑🏻</span>
        </div>

        <p>Join 2.5K+ players worldwide</p>

      </div>

    </section>
  );
}


/* =====================================================
   13. AUTHENTICATION FOOTER COMPONENT
   -----------------------------------------------------
   Contains brand information, footer navigation,
   social links and a newsletter subscription form.
===================================================== */

function AuthFooter({ onBackHome }) {

  return (
    <footer className="auth-footer">


      {/* -------------------------------------------------
         13.1 FOOTER MAIN CONTENT
         -------------------------------------------------
         Contains brand information and footer columns.
      ------------------------------------------------- */}

      <div className="auth-footer-main">


        {/* Brand information and social links */}
        <div className="auth-footer-brand">

          <a href="/" onClick={onBackHome} className="auth-footer-logo">

            <span>♡</span>
            <strong>EmotiCore</strong>

          </a>

          <p>
            Powered by <b>Emotion.</b>
            <br />
            Driven by <b>AI.</b>
          </p>


          {/* Social media links */}
          <div className="auth-footer-socials">

            <a href="https://discord.com" aria-label="Discord">●</a>

            <a href="https://twitter.com" aria-label="Twitter">♥</a>

            <a href="https://instagram.com" aria-label="Instagram">◎</a>

            <a href="https://youtube.com" aria-label="YouTube">▶</a>

          </div>

        </div>


        {/* Quick navigation links */}
        <div className="auth-footer-column">

          <h4>Quick Links</h4>

          <a href="/" onClick={onBackHome}>Home</a>
          <a href="/dashboard">Dashboard</a>
          <a href="/emotion-engine">Emotion Engine</a>
          <a href="/game-arena">Game Arena</a>

        </div>


        {/* Resource links */}
        <div className="auth-footer-column">

          <h4>Resources</h4>

          <a href="#documentation">Documentation</a>
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Use</a>
          <a href="#support">Support</a>

        </div>


        {/* Support links */}
        <div className="auth-footer-column">

          <h4>Support</h4>

          <a href="#help">Help Center</a>
          <a href="#contact">Contact Us</a>
          <a href="#feedback">Feedback</a>
          <a href="#report">Report an Issue</a>

        </div>


        {/* Newsletter subscription form */}
        <div className="auth-footer-newsletter">

          <h4>Stay Connected</h4>

          <p>Be the first to know about new updates &amp; features.</p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              event.currentTarget.reset();
            }}
          >

            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              required
            />

            <button type="submit" aria-label="Subscribe">
              ➤
            </button>

          </form>

        </div>

      </div>


      {/* Copyright and team credit */}
      <div className="auth-footer-bottom">

        <span>© 2026 EmotiCore. All rights reserved.</span>

        <span>Crafted with <b>♥</b> by Team Emotion Raiders</span>

      </div>

    </footer>
  );
}


/* =====================================================
   14. MAIN AUTH COMPONENT
   -----------------------------------------------------
   Combines the Navbar, authentication form,
   illustration, feature cards, security information
   and testimonial section into one complete page.
===================================================== */

export default function Auth({ onBackHome }) {


  /* ---------------------------------------------------
     14.1 READ AUTHENTICATION MODE FROM URL
     ---------------------------------------------------
     Reads the mode query parameter.

     /auth?mode=login  -> Login form
     /auth?mode=signup -> Signup form
  --------------------------------------------------- */

  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'signup'
    ? 'signup'
    : 'login';

  const [activeTab, setActiveTab] = useState(initialMode);


  /* ---------------------------------------------------
     14.2 HANDLE BACK TO HOME
     ---------------------------------------------------
     Calls the optional parent callback when provided.
     Prevents default link navigation in that case.
  --------------------------------------------------- */

  function handleBackHome(event) {

    if (onBackHome) {
      event.preventDefault();
      onBackHome();
    }

  }


  /* ---------------------------------------------------
     14.3 OPEN SIGNUP FORM
     ---------------------------------------------------
     Switches to the signup tab and smoothly scrolls
     to the authentication form.
  --------------------------------------------------- */

  function openSignup() {

    setActiveTab('signup');

    document.querySelector('.auth-form-card')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

  }


  /* ===================================================
     15. AUTHENTICATION PAGE LAYOUT
     -----------------------------------------------------
     Renders the complete authentication page and
     arranges all reusable sections.
  =================================================== */

  return (
    <div className="auth-page">

      {/* Main navigation bar */}
      <Navbar />


      <main className="auth-main">


        {/* -------------------------------------------------
           15.1 AUTHENTICATION INTRODUCTION
           -------------------------------------------------
           Displays the welcome message, project tagline
           and gaming illustration.
        ------------------------------------------------- */}

        <section className="auth-intro">

          <h1>

            Welcome Back to

            <span>
              <span className="auth-emoti-text">Emoti</span>
              <span className="auth-gradient-text">Core</span>
            </span>

          </h1>


          <p className="auth-intro-description">
            Sign in to continue your emotion-adaptive gaming journey and unlock
            your personalized experience.
          </p>


          <div className="auth-ai-badge">
            ✦ AI understands you. Games adapt for you.
          </div>


          {/* Gaming illustration */}
          <GamingIllustration />

        </section>


        {/* -------------------------------------------------
           15.2 AUTHENTICATION FORM
           -------------------------------------------------
           Renders the login/signup form and passes
           the active tab and its setter as props.
        ------------------------------------------------- */}

        <div className="auth-form-column">

          <LoginForm
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

        </div>


        {/* -------------------------------------------------
           15.3 ADDITIONAL INFORMATION CARDS
           -------------------------------------------------
           Displays journey features and security details.
        ------------------------------------------------- */}

        <JourneyCard />

        <SecurityCard />


        {/* -------------------------------------------------
           15.4 TESTIMONIAL SECTION
           -------------------------------------------------
           Displays testimonials and allows users
           to open the signup form.
        ------------------------------------------------- */}

        <div className="auth-testimonial-wrap">

          <TestimonialBanner onCreateAccount={openSignup} />

        </div>

      </main>

    </div>
  );
}
