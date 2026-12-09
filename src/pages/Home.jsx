
import "./Home.css";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";


const features = [
  {
    icon: "◎",
    color: "pink",
    title: "Player Monitoring",
    description:
      "Facial cues and gameplay signals help estimate your current player state.",
    number: "01",
  },
  {
    icon: "♧",
    color: "blue",
    title: "Adaptive Gameplay",
    description:
      "Game speed and difficulty respond to your estimated state.",
    number: "02",
  },
  {
    icon: "✦",
    color: "purple",
    title: "Smart Suggestions",
    description:
      "Get timely suggestions to adjust game intensity or take a break.",
    number: "03",
  },
  {
    icon: "▥",
    color: "green",
    title: "Game Analytics",
    description:
      "Review reaction time, accuracy and overall gameplay performance.",
    number: "04",
  },
];

const engineSteps = [
  {
    icon: "◎",
    color: "pink",
    title: "Detect",
    description:
      "Collect gameplay signals such as reaction time, accuracy and player responses.",
  },
  {
    icon: "♧",
    color: "blue",
    title: "Analyze",
    description:
      "Analyze gameplay patterns to estimate focus, stress, fatigue and engagement.",
  },
  {
    icon: "☷",
    color: "purple",
    title: "Adapt",
    description:
      "Adjust game difficulty and intensity according to the estimated player state.",
  },
  {
    icon: "☆",
    color: "green",
    title: "Recommend",
    description:
      "Provide personalized suggestions to improve the gaming experience.",
  },
];

const emotionData = [
  { name: "Stress", value: 45, color: "pink" },
  { name: "Focus", value: 80, color: "blue" },
  { name: "Fatigue", value: 35, color: "purple" },
  { name: "Engagement", value: 70, color: "green" },
];

const stats = [
  {
    icon: "◎",
    value: "04",
    label: "Player States",
    description: "Understand your focus, stress, fatigue and engagement.",
    color: "pink",
  },
  {
    icon: "♧",
    value: "04",
    label: "Smart Game Engine",
    description: "Detect, analyze, adapt and recommend.",
    color: "blue",
  },
  {
    icon: "▥",
    value: "Game",
    label: "Performance Insights",
    description: "Track your reaction time and game performance.",
    color: "purple",
  },
  {
    icon: "☺",
    value: "AI",
    label: "Personalized Play",
    description: "Get a gaming experience that adapts to your state.",
    color: "green",
  },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [rememberedUser, setRememberedUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("emoticoreRememberedUser") || "null"
      );
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncRememberedUser = () => {
      try {
        setRememberedUser(
          JSON.parse(
            localStorage.getItem("emoticoreRememberedUser") || "null"
          )
        );
      } catch {
        setRememberedUser(null);
      }
    };

    syncRememberedUser();
    window.addEventListener("storage", syncRememberedUser);

    return () => {
      window.removeEventListener("storage", syncRememberedUser);
    };
  }, []);

  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="EmotiCore Home">
        <span className="brand-logo">♡</span>

        <span className="brand-copy">
          <strong>EmotiCore</strong>
          <small>
            Powered by <b>Emotion.</b> Driven by <b>AI.</b>
          </small>
        </span>
      </Link>

      <nav className="nav-links" aria-label="Main navigation">
        <Link
          className={location.pathname === "/" ? "active" : ""}
          to="/"
        >
          Home
        </Link>

        <Link to="/#features">Features</Link>

        <Link to="/#engine">How It Works</Link>

        <Link
          to="/about"
          className={location.pathname === "/about" ? "active" : ""}
        >
          About
        </Link>
      </nav>

      <div className="nav-actions">
        {location.pathname === "/auth" ? (
          <>
            {rememberedUser && (
              <Link
                to="/dashboard"
                className="button gradient-button nav-cta"
              >
                Continue to Dashboard
              </Link>
            )}

            <button
              className={`theme-toggle ${theme}`}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              <span className="toggle-icon sun">☀️</span>
              <span className="toggle-icon moon">🌙</span>
              <span className="toggle-thumb" />
            </button>
          </>
        ) : (
          <>
            <Link to="/auth?mode=login" className="login-btn">
              Login
            </Link>

            <button
              className={`theme-toggle ${theme}`}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              <span className="toggle-icon sun">☀️</span>
              <span className="toggle-icon moon">🌙</span>
              <span className="toggle-thumb" />
            </button>

            <Link
              to="/auth?mode=signup"
              className="button gradient-button nav-cta"
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

function EmotionFeed() {
  return (
    <aside className="hero-widgets" aria-label="Emotion status">
      <div className="glass-card emotion-feed">
        <div className="widget-heading">
          <strong>Live Emotion Feed</strong>

          <span className="live-dot">
            <span className="live-indicator" /> Live
          </span>
        </div>

        {emotionData.map((emotion) => (
          <div className="emotion-row" key={emotion.name}>
            <span className="emotion-name">{emotion.name}</span>

            <div
              className={`mini-track ${emotion.color}`}
              role="progressbar"
              aria-label={emotion.name}
              aria-valuenow={emotion.value}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${emotion.value}%` }} />
            </div>

            <strong>{emotion.value}%</strong>
          </div>
        ))}
      </div>

      <div className="glass-card current-state">
        <div className="current-state-copy">
          <small>Current State</small>
          <h3>Balanced Flow</h3>
          <p>You're in the zone! Keep going!</p>
        </div>

        <span className="state-emoji" aria-label="Relaxed">
          😌
        </span>
      </div>
    </aside>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-copy">
        <span className="eyebrow">
          ✧ AI-Powered Emotion Adaptive Gaming
        </span>

        <h1>
          <span className="heading-black">Gaming That</span>
          <br />
          <span className="heading-gradient">Feels You.</span>
        </h1>

        <p className="hero-description">
          EmotiCore reads your emotions in real-time and adapts the game
          to match your mind, so you stay in the perfect flow.
        </p>

        <div className="hero-actions">
          <Link to="/demo" className="button outline-button">
            <span aria-hidden="true">▷</span> Watch Demo
          </Link>
        </div>

        <div className="quick-benefits">
          <div className="benefit-item">
            <span className="benefit-icon pink-text">◎</span>
            <span>
              Real-time
              <br />
              Emotion AI
            </span>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon blue-text">♧</span>
            <span>
              Adaptive
              <br />
              Gameplay
            </span>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon purple-text">♡</span>
            <span>
              Personalized
              <br />
              Experience
            </span>
          </div>
        </div>
      </div>

      <div className="hero-art">
        <span className="floating-icon floating-game" aria-hidden="true">
          ♧
        </span>

        <span className="floating-icon floating-heart" aria-hidden="true">
          ♥
        </span>

        <span className="floating-icon floating-bolt" aria-hidden="true">
          ϟ
        </span>

        <img
          src="/gamer.png"
          alt="Gamer enjoying an adaptive gaming experience"
          className="gamer-image"
        />
      </div>

      <EmotionFeed />
    </section>
  );
}

function Features() {
  const { theme } = useTheme();

  return (
    <section
      className={`features-section features-${theme}`}
      id="features"
    >
      <div className="features-heading">
        <span className="features-eyebrow">
          ✧ WHY EMOTICORE?
        </span>

        <h2>
          Features That Make{" "}
          <span>Gaming Smarter</span>
        </h2>

        <p>
          A more personalized gaming experience through
          player-state awareness.
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature) => (
          <article
            className={`feature-card feature-${feature.color}`}
            key={feature.title}
          >
            <div className="feature-card-top">
              <div className="feature-icon">
                {feature.icon}
              </div>

              <span className="feature-number">
                {feature.number}
              </span>
            </div>

            <h3>{feature.title}</h3>

            <p>{feature.description}</p>

            <div className="feature-card-glow" />
          </article>
        ))}
      </div>
    </section>
  );
}

function Engine() {
  return (
    <section className="engine-section" id="engine">
      <div className="section-heading">
        <span className="eyebrow section-eyebrow">
          ✧ HOW IT WORKS
        </span>

        <h2>The EmotiCore Engine</h2>
      </div>

      <div className="steps-grid">
        {engineSteps.map((step, index) => (
          <div className="engine-step" key={step.title}>
            <div className={`step-icon ${step.color}`}>
              {step.icon}
            </div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>

            {index < engineSteps.length - 1 && (
              <span className="step-arrow" aria-hidden="true">
                ⟶
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section
      className="stats-bar"
      id="stats"
      aria-label="EmotiCore features"
    >
      {stats.map((stat) => (
        <div className="stat-item" key={stat.label}>
          <span className={`stat-icon ${stat.color}`}>
            {stat.icon}
          </span>

          <div className="stat-copy">
            <strong>{stat.value}</strong>
            <h3>{stat.label}</h3>
            <p>{stat.description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.hash]);

  return (
    <div className="app-shell">
      <Navbar />

      <main>
        <Hero />
        <Features />
        <Engine />
        <Stats />
      </main>

     
    </div>
  );
}
