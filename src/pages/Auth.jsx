import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './Auth.css';
import { Navbar } from "./Home.jsx";


const features = [
  { icon: '♧', title: 'Emotion Tracking', description: 'Real-time emotion analysis & insights', color: 'blue' },
  { icon: '🎮', title: 'Adaptive Gameplay', description: 'Games adjust to match your state', color: 'purple' },
  { icon: '✿', title: 'Personalized Recommendations', description: 'AI suggests the best for you', color: 'pink' },
  { icon: '★', title: 'Progress & Achievements', description: 'Track, achieve and level up', color: 'orange' },
];

const testimonials = [
  { quote: 'EmotiCore feels like it was built just for me. The games adapt perfectly to how I feel!', author: 'Alex, EmotiCore Player' },
  { quote: 'I love how the gaming experience changes with my mood. Every session feels different!', author: 'Sam, EmotiCore Player' },
  { quote: 'A fresh way to play games while understanding my focus and emotions.', author: 'Jamie, EmotiCore Player' },
  { quote: 'The personalized experience makes every gaming session more enjoyable.', author: 'Taylor, EmotiCore Player' },
];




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


function LoginForm({ activeTab, setActiveTab }) {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');

  const [name, setName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
const [signupEmail, setSignupEmail] = useState('');

const email = activeTab === 'login' ? loginEmail : signupEmail;
  const [username, setUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const password = activeTab === 'login'
    ? loginPassword
    : signupPassword;

  const passwordRules = [
    { label: '8–16 characters', valid: password.length >= 8 && password.length <= 16 },
    { label: 'At least one uppercase letter (A–Z)', valid: /[A-Z]/.test(password) },
    { label: 'At least one lowercase letter (a–z)', valid: /[a-z]/.test(password) },
    { label: 'At least one number (0–9)', valid: /[0-9]/.test(password) },
    { label: 'At least one special character', valid: /[^A-Za-z0-9\s]/.test(password) },
    { label: 'No spaces', valid: password.length > 0 && !/\s/.test(password) },
  ];

  const validPasswordRules = passwordRules.filter(rule => rule.valid).length;

  function switchTab(tab) {
    setActiveTab(tab);
    setMessage('');
    setMessageType('');
    setFieldErrors({});
    setSubmitted(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  function showFormMessage(text, type = 'error') {
    setMessage(text);
    setMessageType(type);
  }

  function validateField(field, value) {
    const text = String(value ?? '').trim();

    switch (field) {
      case 'name':
        return text ? '' : 'Full Name is required.';

      case 'email':
        if (!text) return activeTab === 'login'
          ? 'Email or Username is required.'
          : 'Email Address is required.';

        if (activeTab === 'signup' &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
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

    
function handleSubmit(event) {
  event.preventDefault();

  const fields = activeTab === 'signup'
    ? ['name', 'email', 'username', 'password', 'confirmPassword']
    : ['email', 'password'];

  const values = {
    name,
    email,
    username,
    password,
    confirmPassword,
  };

  const errors = {};

  fields.forEach(field => {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  });

  setFieldErrors(errors);
  setSubmitted(true);
  setMessage('');

  if (Object.keys(errors).length > 0) {
    showFormMessage('Please correct the highlighted fields.');
    return;
  }

  // Read previously registered demo accounts
  let users = [];

  try {
    users = JSON.parse(
      localStorage.getItem('emoticoreUsers') || '[]'
    );

    if (!Array.isArray(users)) users = [];
  } catch {
    users = [];
  }

  // SIGN UP
  if (activeTab === 'signup') {

    const emailExists = users.some(
      user => user.email.toLowerCase() === email.trim().toLowerCase()
    );

    const usernameExists = users.some(
      user => user.username.toLowerCase() === username.trim().toLowerCase()
    );

    const duplicateErrors = {};

    if (emailExists) {
      duplicateErrors.email = 'This email is already registered.';
    }

    if (usernameExists) {
      duplicateErrors.username = 'This username is already taken.';
    }

    if (Object.keys(duplicateErrors).length > 0) {
      setFieldErrors(duplicateErrors);
      showFormMessage('Please use a different email or username.');
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      username: username.trim().toLowerCase(),
      password: signupPassword,
    };

    users.push(newUser);

    localStorage.setItem(
      'emoticoreUsers',
      JSON.stringify(users)
    );

    // Automatically log in after registration
const currentUser = JSON.stringify({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
    });
    sessionStorage.setItem('emoticoreCurrentUser', currentUser);
    localStorage.removeItem('emoticoreRememberedUser');

navigate('/dashboard');
return;
  }

  // LOGIN
  const identifier = email.trim().toLowerCase();

  const matchedUser = users.find(user =>
    user.email.toLowerCase() === identifier ||
    user.username.toLowerCase() === identifier
  );

  if (!matchedUser || matchedUser.password !== loginPassword) {
    showFormMessage('Invalid email/username or password.');
    return;
  }

  // Save temporary logged-in user
  const currentUser = JSON.stringify({
    id: matchedUser.id,
    name: matchedUser.name,
    email: matchedUser.email,
    username: matchedUser.username,
  });
  if (rememberMe) {
    localStorage.setItem('emoticoreRememberedUser', currentUser);
    sessionStorage.removeItem('emoticoreCurrentUser');
  } else {
    sessionStorage.setItem('emoticoreCurrentUser', currentUser);
    localStorage.removeItem('emoticoreRememberedUser');
  }

  showFormMessage('Login successful! Redirecting...', 'success');

  navigate('/dashboard');
}


  function handleForgotPassword(event) {
    event.preventDefault();
    const emailToFind = resetEmail.trim().toLowerCase();
    let users = [];
    try { users = JSON.parse(localStorage.getItem('emoticoreUsers') || '[]'); } catch { users = []; }
    const userIndex = users.findIndex(user => user.email?.toLowerCase() === emailToFind);
    if (userIndex === -1) { showFormMessage('No account found with this email.'); return; }
    if (resetPassword.length < 8 || resetPassword.length > 16 || !/[A-Z]/.test(resetPassword) || !/[a-z]/.test(resetPassword) || !/[0-9]/.test(resetPassword) || !/[^A-Za-z0-9\s]/.test(resetPassword) || /\s/.test(resetPassword)) {
      showFormMessage('New password must meet all password requirements.'); return;
    }
    if (resetPassword !== resetConfirmPassword) { showFormMessage('Passwords do not match.'); return; }
    users[userIndex].password = resetPassword;
    localStorage.setItem('emoticoreUsers', JSON.stringify(users));
    setShowForgotPassword(false);
    setResetEmail(''); setResetPassword(''); setResetConfirmPassword('');
    showFormMessage('Password updated. You can now log in.', 'success');
  }

  function updateField(field, value, setter) {
    setter(value);

    if (submitted) {
      setFieldErrors(previous => ({
        ...previous,
        [field]: validateField(field, value),
        ...(field === 'password' && activeTab === 'signup'
          ? { confirmPassword: confirmPassword
              ? (value === confirmPassword ? '' : 'Passwords do not match.')
              : ''
            }
          : {}),
      }));
    }
  }

  return (
    <section className="auth-form-card">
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

      <div className="auth-form-heading">
        <h2>{activeTab === 'login' ? 'Welcome back! 👋' : 'Create Your Account ✨'}</h2>
        <p>
          {activeTab === 'login'
            ? 'Login to access your EmotiCore dashboard'
            : 'Create an account for your personalized gaming journey'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {activeTab === 'signup' && (
          <>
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
            {fieldErrors.name && <p className="auth-field-error">{fieldErrors.name}</p>}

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
            {fieldErrors.email && <p className="auth-field-error">{fieldErrors.email}</p>}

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
            {fieldErrors.username && <p className="auth-field-error">{fieldErrors.username}</p>}
          </>
        )}

        {activeTab === 'login' && (
          <>
            <label className={`auth-input-wrap ${fieldErrors.email ? 'input-error' : ''}`}>
              <span className="auth-input-icon">✉</span>
              <input
                type="text"
                placeholder="Email or Username"
                value={email}
                onChange={e => updateField('email', e.target.value, setLoginEmail)}
                autoComplete="username"
              />
            </label>
            {fieldErrors.email && <p className="auth-field-error">{fieldErrors.email}</p>}
          </>
        )}

        <label className={`auth-input-wrap ${fieldErrors.password ? 'input-error' : ''}`}>
          <span className="auth-input-icon">♙</span>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder={activeTab === 'signup' ? 'Create Password' : 'Password'}
            value={password}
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
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword(previous => !previous)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '◉' : '◎'}
          </button>
        </label>
        {fieldErrors.password && <p className="auth-field-error">{fieldErrors.password}</p>}

        {activeTab === 'signup' && (
          <>
            <div className="auth-password-rules">
              <div className="auth-password-rules-heading">
                <strong>Password Requirements</strong>
                <span>{validPasswordRules}/6 completed</span>
              </div>

              <div className="auth-password-strength">
                <span
                  className={`auth-password-strength-fill strength-${validPasswordRules}`}
                  style={{ width: `${(validPasswordRules / 6) * 100}%` }}
                />
              </div>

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

            <label className={`auth-input-wrap ${fieldErrors.confirmPassword ? 'input-error' : ''}`}>
              <span className="auth-input-icon">♙</span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => updateField('confirmPassword', e.target.value, setConfirmPassword)}
                autoComplete="new-password"
              />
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

            {confirmPassword && (
              <p className={`auth-match-message ${password === confirmPassword ? 'valid' : ''}`}>
                {password === confirmPassword
                  ? '✓ Passwords match'
                  : 'Passwords do not match'}
              </p>
            )}
          </>
        )}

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
              onClick={() => { setShowForgotPassword(true); setMessage(''); setMessageType(''); }}
            >
              Forgot Password?
            </button>
          </div>
        )}

        {message && (
          <p
            className={`auth-form-message ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        )}

        <button type="submit" className="auth-submit-button">
          {activeTab === 'login' ? 'Login to EmotiCore' : 'Create My Account'}
          <span>→</span>
        </button>
      </form>

      {showForgotPassword && (
        <form className="auth-form" onSubmit={handleForgotPassword}>
          <h3>Reset Password</h3>
          <p>Enter your registered email and choose a new password.</p>
          <label className="auth-input-wrap"><input type="email" placeholder="Registered email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} required /></label>
          <label className="auth-input-wrap"><input type="password" placeholder="New password" value={resetPassword} onChange={e => setResetPassword(e.target.value)} required /></label>
          <label className="auth-input-wrap"><input type="password" placeholder="Confirm new password" value={resetConfirmPassword} onChange={e => setResetConfirmPassword(e.target.value)} required /></label>
          <button className="auth-submit-button" type="submit">Update Password →</button>
          <button className="auth-text-button" type="button" onClick={() => setShowForgotPassword(false)}>Back to Login</button>
        </form>
      )}

      <div className="auth-divider">
        <span />
        <p>or continue with</p>
        <span />
      </div>

      <div className="auth-social-buttons">
        <button type="button" onClick={() => showFormMessage('Google login needs to be connected.', 'info')}>
          <span className="auth-google-icon">G</span> Google
        </button>
        <button type="button" onClick={() => showFormMessage('Discord login needs to be connected.', 'info')}>
          <span className="auth-discord-icon">●</span> Discord
        </button>
        <button type="button" onClick={() => showFormMessage('Apple login needs to be connected.', 'info')}>
          <span className="auth-apple-icon"></span> Apple
        </button>
      </div>
    </section>
  );
}



function JourneyCard() {
  return (
    <section className="auth-journey-card">
      <h3>Your Journey, Powered by AI</h3>
      <div className="auth-feature-grid">
        {features.map((feature) => (
          <article className="auth-feature" key={feature.title}>
            <div className={`auth-feature-icon ${feature.color}`}>{feature.icon}</div>
            <h4>{feature.title}</h4>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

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

function TestimonialBanner({ onCreateAccount }) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const testimonial = testimonials[activeTestimonial];

  return (
    <section className="auth-testimonial-banner">
      <div className="auth-testimonial-avatar">🧑🏻‍💻</div>

      <div className="auth-testimonial-copy">
        <p>"{testimonial.quote}"</p>
        <strong>— {testimonial.author}</strong>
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

      <button type="button" className="auth-create-button" onClick={onCreateAccount}>
        ♙ Create New Account
      </button>

      <div className="auth-community">
        <div className="auth-community-avatars">
          <span>👩🏻</span><span>👨🏽</span><span>👩🏾</span><span>🧑🏻</span>
        </div>
        <p>Join 2.5K+ players worldwide</p>
      </div>
    </section>
  );
}

function AuthFooter({ onBackHome }) {
  return (
    <footer className="auth-footer">
      <div className="auth-footer-main">
        <div className="auth-footer-brand">
          <a href="/" onClick={onBackHome} className="auth-footer-logo">
            <span>♡</span><strong>EmotiCore</strong>
          </a>
          <p>Powered by <b>Emotion.</b><br />Driven by <b>AI.</b></p>
          <div className="auth-footer-socials">
            <a href="https://discord.com" aria-label="Discord">●</a>
            <a href="https://twitter.com" aria-label="Twitter">♥</a>
            <a href="https://instagram.com" aria-label="Instagram">◎</a>
            <a href="https://youtube.com" aria-label="YouTube">▶</a>
          </div>
        </div>

        <div className="auth-footer-column">
          <h4>Quick Links</h4>
          <a href="/" onClick={onBackHome}>Home</a>
          <a href="/dashboard">Dashboard</a>
          <a href="/emotion-engine">Emotion Engine</a>
          <a href="/game-arena">Game Arena</a>
        </div>

        <div className="auth-footer-column">
          <h4>Resources</h4>
          <a href="#documentation">Documentation</a>
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Use</a>
          <a href="#support">Support</a>
        </div>

        <div className="auth-footer-column">
          <h4>Support</h4>
          <a href="#help">Help Center</a>
          <a href="#contact">Contact Us</a>
          <a href="#feedback">Feedback</a>
          <a href="#report">Report an Issue</a>
        </div>

        <div className="auth-footer-newsletter">
          <h4>Stay Connected</h4>
          <p>Be the first to know about new updates &amp; features.</p>
          <form onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); }}>
            <input type="email" placeholder="Enter your email" aria-label="Email address" required />
            <button type="submit" aria-label="Subscribe">➤</button>
          </form>
        </div>
      </div>

      <div className="auth-footer-bottom">
        <span>© 2026 EmotiCore. All rights reserved.</span>
        <span>Crafted with <b>♥</b> by Team Emotion Raiders</span>
      </div>
    </footer>
  );
}

export default function Auth({ onBackHome }) {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [activeTab, setActiveTab] = useState(initialMode);

  function handleBackHome(event) {
    if (onBackHome) {
      event.preventDefault();
      onBackHome();
    }
  }

  function openSignup() {
    setActiveTab('signup');
    document.querySelector('.auth-form-card')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }

  return (
    <div className="auth-page">
      <Navbar />

      <main className="auth-main">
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

          <div className="auth-ai-badge">✦ AI understands you. Games adapt for you.</div>
          <GamingIllustration />
        </section>

        <div className="auth-form-column">
          <LoginForm activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>

        <JourneyCard />
        <SecurityCard />

        <div className="auth-testimonial-wrap">
          <TestimonialBanner onCreateAccount={openSignup} />
        </div>
      </main>
    </div>
  );
}