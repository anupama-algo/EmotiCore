
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import './Calibration.css';

// =====================================================
// 1. CALIBRATION STEPS
// Each object represents one step in the calibration flow.
// The step index is used to decide which screen to display.
// =====================================================

const steps = [
  { title: 'Welcome', icon: '①' },
  { title: 'Camera Setup', icon: '▣' },
  { title: 'Microphone Setup', icon: '♬' },
  { title: 'Adaptive Gaming Preview', icon: '◎' },
  { title: 'Ready to Play', icon: '✦' },
];

// =====================================================
// 2. WELCOME SCREEN CARD DATA
// These cards explain what EmotiCore may use to
// personalize the gaming experience.
// =====================================================

const captures = [
  {
    icon: '▣',
    title: 'Camera Setup',
    description:
      'Check your camera before starting a game. With your permission, visual signals can be used during gameplay.',
    color: 'pink',
  },
  {
    icon: '♬',
    title: 'Microphone Setup',
    description:
      'Test your microphone. Optional voice signals can help EmotiCore understand changes during your gaming session.',
    color: 'purple',
  },
  {
    icon: '🎮',
    title: 'Gameplay Monitoring',
    description:
      'Your gameplay patterns help EmotiCore understand your experience and adapt challenges in real time.',
    color: 'blue',
  },
];

// =====================================================
// 3. CALIBRATION COMPONENT
// Main component responsible for the complete
// device setup and calibration experience.
// =====================================================

function Calibration() {

  // Used to navigate to another application route.
  const navigate = useNavigate();

  // ---------------------------------------------------
  // 3.1 STATE VARIABLES
  // ---------------------------------------------------

  // Stores the currently selected calibration step.
  // 0 = Welcome, 1 = Camera, 2 = Microphone,
  // 3 = Adaptive Preview, 4 = Ready to Play.
  const [step, setStep] = useState(0);

  // Tracks whether the camera check was successful.
  const [cameraReady, setCameraReady] = useState(false);

  // Tracks whether the microphone permission check succeeded.
  const [micReady, setMicReady] = useState(false);

  // Stores the active camera MediaStream.
  const [cameraStream, setCameraStream] = useState(null);

  // Stores whether the user has given device-access consent.
  const [consent, setConsent] = useState(false);

  // Stores status and error messages shown in the UI.
  const [message, setMessage] = useState('');

  // ---------------------------------------------------
  // 3.2 REFS
  // ---------------------------------------------------

  // References the video element used for camera preview.
  const videoRef = useRef(null);

  // References the main calibration content section.
  // Used to scroll to the section after changing steps.
  const calibrationSectionRef = useRef(null);

  // =====================================================
  // 4. CAMERA STREAM EFFECTS
  // =====================================================

  // Connects the camera stream to the HTML video element
  // whenever cameraStream changes.
  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  // Stops the camera when the user leaves Camera Setup.
  // This releases the camera tracks and resets camera state.
  useEffect(() => {
    if (step !== 1 && cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());

      setCameraStream(null);
      setCameraReady(false);
    }
  }, [step, cameraStream]);

  // =====================================================
  // 5. DEVICE PERMISSION CHECK FUNCTIONS
  // =====================================================

  // -----------------------------------------------------
  // 5.1 CAMERA CHECK
  // Requests camera permission and starts the live preview.
  // -----------------------------------------------------

  async function checkCamera() {
    // Clear any previous status message.
    setMessage('');

    // Camera access is allowed only after user consent.
    if (!consent) {
      setMessage('Please give consent before testing your camera.');
      return;
    }

    try {
      // Stop any previously running camera stream.
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }

      // Request camera access from the browser.
      // Audio is disabled because this is only a camera check.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24, max: 24 },
        },
        audio: false,
      });

      // Save the stream so the video element can display it.
      setCameraStream(stream);

      // Update the camera status and show a success message.
      setCameraReady(true);
      setMessage('Camera is live! Preview is active.');

    } catch (error) {
      // Handle unavailable camera or denied permission.
      setCameraReady(false);
      setMessage(
        'Camera unavailable or permission denied. You can still continue the demo.'
      );
    }
  }

  // -----------------------------------------------------
  // 5.2 MICROPHONE CHECK
  // Requests microphone permission temporarily.
  // -----------------------------------------------------

  async function checkMicrophone() {
    // Clear any previous status message.
    setMessage('');

    // Microphone access also requires user consent.
    if (!consent) {
      setMessage('Please give consent before testing your microphone.');
      return;
    }

    try {
      // Request microphone access without camera access.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });

      // Stop the microphone tracks after the permission check.
      // This check does not keep the microphone active.
      stream.getTracks().forEach((track) => track.stop());

      // Update microphone status.
      setMicReady(true);
      setMessage('Microphone permission check completed for this demo.');

    } catch (error) {
      // Handle unavailable microphone or denied permission.
      setMicReady(false);
      setMessage(
        'Microphone unavailable or permission denied. You can still continue the demo.'
      );
    }
  }

  // =====================================================
  // 6. CALIBRATION STEP NAVIGATION
  // =====================================================

  // -----------------------------------------------------
  // 6.1 MOVE TO THE NEXT STEP
  // -----------------------------------------------------

  function continueStep() {
    setMessage('');

    // Increase the step number but do not exceed the last step.
    setStep((current) => Math.min(current + 1, steps.length - 1));

    // Scroll the calibration section into view smoothly.
    calibrationSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  // -----------------------------------------------------
  // 6.2 MOVE TO THE PREVIOUS STEP
  // -----------------------------------------------------

  function goBack() {
    setMessage('');

    // Decrease the step number but never go below zero.
    setStep((current) => Math.max(current - 1, 0));

    // Scroll back to the calibration content.
    calibrationSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  // -----------------------------------------------------
  // 6.3 FINISH CALIBRATION
  // -----------------------------------------------------

  function finishCalibration() {
    // Navigate to the Dashboard after the final step.
    navigate('/dashboard');
  }

  // =====================================================
  // 7. JSX - PAGE LAYOUT
  // =====================================================

  return (
    <main className="calibration-page">

      {/* Background decorative elements */}
      <div className="calibration-orb calibration-orb-left" />
      <div className="calibration-orb calibration-orb-right" />

      {/* =================================================
          7.1 NAVBAR
          Contains branding, navigation links and theme toggle.
      ================================================= */}

      <header className="em-navbar">

        {/* Brand logo and name */}
        <Link className="em-brand" to="/">
          <span className="em-brand-logo">♡</span>

          <span className="em-brand-text">
            <strong>EmotiCore</strong>
            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>
          </span>
        </Link>

        {/* Main navigation links */}
        <nav className="em-nav">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link className="selected" to="/calibration">
            Emotion Engine
          </Link>
          <Link to="/dashboard">Game Arena</Link>
          <Link to="/analytics">Analytics</Link>
        </nav>

        {/* Settings navigation */}
        <Link
          to="/settings"
          className="em-settings-link"
          aria-label="Settings"
          title="Settings"
        >
          ⚙
        </Link>

        {/* Reusable light/dark theme toggle */}
        <ThemeToggle />
      </header>

      {/* =================================================
          7.2 HERO SECTION
          Introduces the calibration process.
      ================================================= */}

      <section className="calibration-hero">

        <span className="calibration-eyebrow">
          <span>◎</span> AI Calibration
        </span>

        <h1>
          Let’s prepare your
          <br />
          <span>gaming experience.</span>
        </h1>

        <p className="calibration-hero-description">
          EmotiCore adapts your gaming experience based on your gameplay.
          Set up your devices now, and real-time monitoring can begin
          when you start playing.
        </p>

        {/* Hero illustration */}
        <div className="calibration-hero-art">
          <img
            className="calibration-hero"
            src="/calibration-hero.png"
            alt="Emotion-aware gaming experience illustration"
          />
        </div>
      </section>

      {/* =================================================
          7.3 CALIBRATION STEPPER
          Displays all five steps and highlights the current one.
      ================================================= */}

      <section
        className="calibration-stepper"
        aria-label="Calibration steps"
      >
        {steps.map((item, index) => (
          <button
            type="button"
            key={item.title}
            className={`calibration-step ${
              index === step ? 'active' : ''
            } ${index < step ? 'completed' : ''}`}
            onClick={() => {
              // Allow the user to directly select a step.
              setStep(index);
              setMessage('');

              // Scroll to the main calibration content.
              calibrationSectionRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }}
          >
            {/* Show a check mark for completed steps. */}
            <span className="calibration-step-icon">
              {index < step ? '✓' : item.icon}
            </span>

            <span className="calibration-step-number">
              {index + 1}
            </span>

            <span className="calibration-step-title">
              {item.title}
            </span>
          </button>
        ))}
      </section>

      {/* =================================================
          7.4 MAIN CALIBRATION CONTENT
          The displayed content changes according to step.
      ================================================= */}

      <section
        className="calibration-capture-section"
        ref={calibrationSectionRef}
      >
        <span className="calibration-section-icon">〰</span>

        {/* Heading changes according to the selected step. */}
        <h2>
          {step === 0 ? 'What We’ll Capture' : steps[step].title}
        </h2>

        <p className="calibration-section-description">
          {step === 0
            ? 'Explore the signals that may help personalize your gaming experience.'
            : 'Follow the steps below. You can continue without enabling your devices.'}
        </p>

        {/* -------------------------------------------------
            7.4.1 WELCOME SCREEN
            Displays the three introductory information cards.
        ------------------------------------------------- */}

        {step === 0 ? (
          <div className="calibration-capture-grid">

            {captures.map((item) => (
              <article
                className={`capture-card capture-${item.color}`}
                key={item.title}
              >
                <div className="capture-card-top">
                  <span className="capture-icon">{item.icon}</span>
                  <span className="capture-check">✓</span>
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}

          </div>
        ) : (

          /* -------------------------------------------------
              7.4.2 DEVICE SETUP AND PREVIEW PANEL
              Displayed for all steps after Welcome.
          ------------------------------------------------- */

          <div className="calibration-action-panel">

            {/* Icon changes according to the current step. */}
            <div className="calibration-action-symbol">
              {step === 1
                ? '▣'
                : step === 2
                  ? '♬'
                  : step === 3
                    ? '◎'
                    : '✦'}
            </div>

            <div className="calibration-action-copy">

              {/* Step-specific heading */}
              <h3>
                {step === 1
                  ? 'Camera Setup'
                  : step === 2
                    ? 'Microphone Setup'
                    : step === 3
                      ? 'Adaptive Gaming Preview'
                      : 'Your setup is ready'}
              </h3>

              {/* ------------------------------------------------
                  7.4.3 ADAPTIVE GAMING PREVIEW
                  Shows the conceptual flow of adaptive gameplay.
              ------------------------------------------------ */}

              {step === 3 && (
                <div className="adaptive-preview-flow">

                  <div className="adaptive-preview-item">
                    <div className="adaptive-preview-icon">◉</div>

                    <div>
                      <h4>Player Signals</h4>
                      <p>
                        Gameplay performance, reaction time and optional device signals.
                      </p>
                    </div>
                  </div>

                  <div className="adaptive-preview-arrow">↓</div>

                  <div className="adaptive-preview-item">
                    <div className="adaptive-preview-icon">✧</div>

                    <div>
                      <h4>Adaptive Engine</h4>
                      <p>
                        Evaluates available signals to understand gameplay patterns.
                      </p>
                    </div>
                  </div>

                  <div className="adaptive-preview-arrow">↓</div>

                  <div className="adaptive-preview-item">
                    <div className="adaptive-preview-icon">🎮</div>

                    <div>
                      <h4>Adjusted Gameplay</h4>
                      <p>
                        Game difficulty, speed and challenges can adapt accordingly.
                      </p>
                    </div>
                  </div>

                </div>
              )}

              {/* Description changes according to the current step. */}
              <p>
                {step === 1
                  ? 'Choose whether to allow camera access. Your live camera preview will appear below.'
                  : step === 2
                    ? 'Choose whether to allow temporary microphone access for this demo.'
                    : step === 3
                      ? 'Real facial and voice analysis is not connected yet. This screen is a UI preview only.'
                      : 'You have completed the demo calibration steps.'}
              </p>

              {/* ------------------------------------------------
                  7.4.4 CAMERA PREVIEW
                  Renders the live camera feed when a stream exists.
              ------------------------------------------------ */}

              {step === 1 && cameraStream && (
                <div className="camera-preview-container">

                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      maxWidth: '360px',
                      aspectRatio: '4 / 3',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      transform: 'scaleX(-1)',
                    }}
                  />

                  <p className="camera-live-status">
                    ● Camera is live
                  </p>
                </div>
              )}

              {/* Camera permission and preview button */}
              {step === 1 && (
                <button
                  className="calibration-device-button"
                  type="button"
                  onClick={checkCamera}
                >
                  {cameraReady ? 'Camera Live ✓' : 'Start Camera'}
                </button>
              )}

              {/* Microphone permission check button */}
              {step === 2 && (
                <button
                  className="calibration-device-button"
                  type="button"
                  onClick={checkMicrophone}
                >
                  {micReady ? 'Microphone Checked ✓' : 'Check Microphone'}
                </button>
              )}

            </div>
          </div>
        )}

        {/* =================================================
            7.5 USER CONSENT
            Checkbox controls permission to test devices.
        ================================================= */}

        <label className="calibration-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />

          <span>
            I consent to temporary camera or microphone access when I choose
            to test them. Device access is optional.
          </span>
        </label>

        {/* =================================================
            7.6 STATUS AND ERROR MESSAGES
            Rendered only when message contains text.
        ================================================= */}

        {message && (
          <p className="calibration-message" role="status">
            {message}
          </p>
        )}

        {/* =================================================
            7.7 STEP NAVIGATION BUTTONS
            Back button appears after the first step.
            Final step displays the Dashboard navigation button.
        ================================================= */}

        <div className="calibration-actions">

          {/* Previous step button */}
          {step > 0 && (
            <button
              className="calibration-previous-button"
              type="button"
              onClick={goBack}
            >
              ← Back
            </button>
          )}

          {/* Continue button for steps before the final step */}
          {step < steps.length - 1 ? (
            <button
              className="calibration-start-button"
              type="button"
              onClick={continueStep}
            >
              {step === 0 ? 'Start AI Calibration' : 'Continue'}
              <span>→</span>
            </button>
          ) : (

            /* Final button navigates to the Dashboard. */
            <button
              className="calibration-start-button"
              type="button"
              onClick={finishCalibration}
            >
              Continue to Dashboard <span>→</span>
            </button>
          )}

        </div>

        {/* Privacy reminder */}
        <p className="calibration-security-note">
          <span>♙</span> Your privacy matters. Device access is requested only
          when you choose a check.
        </p>

        {/* =================================================
            7.8 WHY CALIBRATION SECTION
            Explains the benefits of the calibration process.
        ================================================= */}

        <section className="why-calibration">

          <div className="why-calibration-content">
            <h2>Why Calibration?</h2>

            <ul>
              <li>Personalized game recommendations</li>
              <li>Adaptive difficulty for your current state</li>
              <li>A smoother, smarter and more enjoyable experience</li>
              <li>Games that respond to how you feel</li>
            </ul>
          </div>

          {/* Supporting illustration */}
          <img
            className="why-calibration-image"
            src="/emoticore-gaming.png"
            alt="EmotiCore adaptive gaming illustration"
          />

        </section>
      </section>

      {/* =================================================
          7.9 FOOTER
      ================================================= */}

      <footer className="calibration-page-footer">
        <span>© 2026 EmotiCore</span>
        <span>POWERED BY EMOTION. DRIVEN BY AI.</span>
      </footer>

    </main>
  );
}

// =====================================================
// 8. EXPORT
// Makes Calibration available for routing in App.jsx.
// =====================================================

export default Calibration;
