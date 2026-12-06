
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './Calibration.css';

const steps = [
  { title: 'Welcome', icon: '①' },
  { title: 'Camera Setup', icon: '▣' },
  { title: 'Microphone Setup', icon: '♬' },
  { title: 'Adaptive Gaming Preview', icon: '◎' },
  { title: 'Ready to Play', icon: '✦' },
];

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

function Calibration() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [step, setStep] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState('');

  const videoRef = useRef(null);
  const calibrationSectionRef = useRef(null);

  // Connect camera stream to the video element
  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  // Stop the camera when leaving the Camera Setup step
  useEffect(() => {
    if (step !== 1 && cameraStream) {
      cameraStream.getTracks().forEach((track => track.stop()));
      setCameraStream(null);
      setCameraReady(false);
    }
  }, [step, cameraStream]);

  async function checkCamera() {
    setMessage('');

    if (!consent) {
      setMessage('Please give consent before testing your camera.');
      return;
    }

    try {
      // Stop any previously running camera stream
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 24, max: 24 },
  },
  audio: false,
});

      setCameraStream(stream);
      setCameraReady(true);
      setMessage('Camera is live! Preview is active.');
    } catch (error) {
      setCameraReady(false);
      setMessage(
        'Camera unavailable or permission denied. You can still continue the demo.'
      );
    }
  }

  async function checkMicrophone() {
    setMessage('');

    if (!consent) {
      setMessage('Please give consent before testing your microphone.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });

      stream.getTracks().forEach((track) => track.stop());

      setMicReady(true);
      setMessage('Microphone permission check completed for this demo.');
    } catch (error) {
      setMicReady(false);
      setMessage(
        'Microphone unavailable or permission denied. You can still continue the demo.'
      );
    }
  }

 function continueStep() {
  setMessage('');

  setStep((current) => Math.min(current + 1, steps.length - 1));

  calibrationSectionRef.current?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

  function goBack() {
  setMessage('');

  setStep((current) => Math.max(current - 1, 0));

  calibrationSectionRef.current?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

  function finishCalibration() {
    navigate('/dashboard');
  }

  return (
    <main className="calibration-page">
      <div className="calibration-orb calibration-orb-left" />
      <div className="calibration-orb calibration-orb-right" />

      
{/* Navbar */}

<header className="em-navbar">
  <Link className="em-brand" to="/">
    <span className="em-brand-logo">♡</span>
    <span className="em-brand-text">
      <strong>EmotiCore</strong>
      <small>Powered by <b>Emotion.</b> Driven by <b>AI.</b></small>
    </span>
  </Link>

  <nav className="em-nav">
    <Link to="/">Home</Link>
    <Link to="/dashboard">Dashboard</Link>
    <Link className="selected" to="/calibration">Emotion Engine</Link>
    <Link to="/dashboard">Game Arena</Link>
    <Link to="/analytics">Analytics</Link>
  </nav>

  <Link
    to="/settings"
    className="em-settings-link"
    aria-label="Settings"
    title="Settings"
  >
    ⚙
  </Link>

  <button
  className={`theme-toggle ${theme}`}
  onClick={toggleTheme}
  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
>
  <span className="toggle-icon sun">☀️</span>
  <span className="toggle-icon moon">🌙</span>
  <span className="toggle-thumb" />
</button>
</header>


      {/* Hero */}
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

        <div className="calibration-hero-art">
          <img
            className="calibration-hero"
            src="/calibration-hero.png"
            alt="Emotion-aware gaming experience illustration"
          />
        </div>
      </section>

      {/* Stepper */}
      <section className="calibration-stepper" aria-label="Calibration steps">
        {steps.map((item, index) => (
          <button
            type="button"
            key={item.title}
            className={`calibration-step ${
              index === step ? 'active' : ''
            } ${index < step ? 'completed' : ''}`}
            onClick={() => {
  setStep(index);
  setMessage('');

  calibrationSectionRef.current?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}}
          >
            <span className="calibration-step-icon">
              {index < step ? '✓' : item.icon}
            </span>

            <span className="calibration-step-number">{index + 1}</span>

            <span className="calibration-step-title">{item.title}</span>
          </button>
        ))}
      </section>

      {/* Calibration Content */}
      <section
  className="calibration-capture-section"
  ref={calibrationSectionRef}
>
        <span className="calibration-section-icon">〰</span>

        <h2>{step === 0 ? 'What We’ll Capture' : steps[step].title}</h2>

        {/* Why Calibration */}
        

        <p className="calibration-section-description">
          {step === 0
            ? 'Explore the signals that may help personalize your gaming experience.'
            : 'Follow the steps below. You can continue without enabling your devices.'}
        </p>

        {/* Welcome Cards */}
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
          <div className="calibration-action-panel">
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
              <h3>
                {step === 1
                  ? 'Camera Setup'
                  : step === 2
                    ? 'Microphone Setup'
                    : step === 3
                      ? 'Adaptive Gaming Preview'
                      : 'Your setup is ready'}
              </h3>

{/* Adaptive Gaming Preview */}
{step === 3 && (
  <div className="adaptive-preview-flow">

    <div className="adaptive-preview-item">
      <div className="adaptive-preview-icon">◉</div>
      <div>
        <h4>Player Signals</h4>
        <p>Gameplay performance, reaction time and optional device signals.</p>
      </div>
    </div>

    <div className="adaptive-preview-arrow">↓</div>

    <div className="adaptive-preview-item">
      <div className="adaptive-preview-icon">✧</div>
      <div>
        <h4>Adaptive Engine</h4>
        <p>Evaluates available signals to understand gameplay patterns.</p>
      </div>
    </div>

    <div className="adaptive-preview-arrow">↓</div>

    <div className="adaptive-preview-item">
      <div className="adaptive-preview-icon">🎮</div>
      <div>
        <h4>Adjusted Gameplay</h4>
        <p>Game difficulty, speed and challenges can adapt accordingly.</p>
      </div>
    </div>

  </div>
)}

              <p>
                {step === 1
                  ? 'Choose whether to allow camera access. Your live camera preview will appear below.'
                  : step === 2
                    ? 'Choose whether to allow temporary microphone access for this demo.'
                    : step === 3
                      ? 'Real facial and voice analysis is not connected yet. This screen is a UI preview only.'
                      : 'You have completed the demo calibration steps.'}
              </p>

              {/* Camera Preview */}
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

              {/* Camera Button */}
              {step === 1 && (
                <button
                  className="calibration-device-button"
                  type="button"
                  onClick={checkCamera}
                >
                  {cameraReady ? 'Camera Live ✓' : 'Start Camera'}
                </button>
              )}

              {/* Microphone Button */}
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

        {/* Consent */}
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

        {/* Status Message */}
        {message && (
          <p className="calibration-message" role="status">
            {message}
          </p>
        )}

        {/* Navigation Buttons */}
        <div className="calibration-actions">
          {step > 0 && (
            <button
              className="calibration-previous-button"
              type="button"
              onClick={goBack}
            >
              ← Back
            </button>
          )}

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
            <button
              className="calibration-start-button"
              type="button"
              onClick={finishCalibration}
            >
              Continue to Dashboard <span>→</span>
            </button>
          )}
        </div>

        <p className="calibration-security-note">
          <span>♙</span> Your privacy matters. Device access is requested only
          when you choose a check.
        </p>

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

         <img
  className="why-calibration-image"
  src="/emoticore-gaming.png"
  alt="EmotiCore adaptive gaming illustration"
/>
        </section>
      </section>

      {/* Footer */}
      <footer className="calibration-page-footer">
        <span>© 2026 EmotiCore</span>
        <span>POWERED BY EMOTION. DRIVEN BY AI.</span>
      </footer>
    </main>
  );
}

export default Calibration;
