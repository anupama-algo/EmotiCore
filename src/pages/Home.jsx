
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React hooks, routing utilities, theme context,
   reusable components and required application services.
===================================================== */

import "./Home.css";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";
import { supabase } from "../lib/supabaseClient";


/* =====================================================
   2. HOME PAGE DATA
   -----------------------------------------------------
   Stores the static information displayed in different
   sections of the landing page.
===================================================== */


/* -----------------------------------------------------
   2.1 FEATURES DATA
   -----------------------------------------------------
   Contains the four main features of EmotiCore.
   The Features component uses this array to generate
   feature cards dynamically.
----------------------------------------------------- */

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


/* -----------------------------------------------------
   2.2 ENGINE STEPS DATA
   -----------------------------------------------------
   Defines the four stages explaining how the
   EmotiCore engine is designed to work:
   Detect, Analyze, Adapt and Recommend.
----------------------------------------------------- */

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


/* -----------------------------------------------------
   2.3 EMOTION DATA
   -----------------------------------------------------
   Contains sample emotion values displayed in the
   Emotion Feed widget on the Home page.
----------------------------------------------------- */

const emotionData = [
  { name: "Stress", value: 45, color: "pink" },
  { name: "Focus", value: 80, color: "blue" },
  { name: "Fatigue", value: 35, color: "purple" },
  { name: "Engagement", value: 70, color: "green" },
];


/* -----------------------------------------------------
   2.4 STATISTICS DATA
   -----------------------------------------------------
   Stores the project highlights displayed in the
   Stats section of the landing page.
----------------------------------------------------- */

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


/* =====================================================
   3. NAVBAR COMPONENT
   -----------------------------------------------------
   Displays the main navigation bar of EmotiCore.

   Handles:
   - Brand navigation
   - Main page navigation
   - User authentication status
   - Login and signup links
   - Dashboard access
   - Theme toggle
===================================================== */

export function Navbar() {

  /* ---------------------------------------------------
     3.1 CURRENT USER STATE
     ---------------------------------------------------
     Stores the currently authenticated Supabase user.
     Initially, no user is selected.
  --------------------------------------------------- */

  const [currentUser, setCurrentUser] = useState(null);


  /* ---------------------------------------------------
     3.2 CHECK AND MONITOR USER SESSION
     ---------------------------------------------------
     Checks the existing Supabase session and listens
     for login/logout events to update the navbar.
  --------------------------------------------------- */

  useEffect(() => {

    // Tracks whether the component is still mounted.
    let mounted = true;


    /* Check the existing Supabase session */
    supabase.auth.getSession().then(({ data, error }) => {

      if (error) {
        console.error("Navbar session error:", error);
      }

      if (mounted) {
        setCurrentUser(data?.session?.user ?? null);
      }
    });


    /* Listen for login and logout events */
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {

      if (mounted) {
        setCurrentUser(session?.user ?? null);
      }
    });


    /* Cleanup the authentication listener */
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };

  }, []);


  /* ---------------------------------------------------
     3.3 NAVBAR USER INTERFACE
     ---------------------------------------------------
     Displays different navigation actions depending
     on whether the user is logged in or logged out.
  --------------------------------------------------- */

  return (
    <header className="navbar">

      {/* EmotiCore brand logo and Home navigation */}
      <Link className="brand" to="/" aria-label="EmotiCore Home">

        <span className="brand-logo">♡</span>

        <span className="brand-copy">
          <strong>EmotiCore</strong>

          <small>
            Powered by <b>Emotion.</b> Driven by <b>AI.</b>
          </small>
        </span>

      </Link>


      {/* Main navigation links */}
      <nav className="nav-links" aria-label="Main navigation">

        <Link
          className={location.pathname === "/" ? "active" : ""}
          to="/"
        >
          Home
        </Link>

        <Link to="/#features">
          Features
        </Link>

        <Link to="/#engine">
          How It Works
        </Link>

        <Link
          to="/about"
          className={location.pathname === "/about" ? "active" : ""}
        >
          About
        </Link>

      </nav>


      {/* User-specific navigation actions */}
      <div className="nav-actions">

        {currentUser ? (

          /* Actions visible to authenticated users */
          <>
            <Link
              to="/dashboard"
              className="button gradient-button nav-cta"
            >
              Continue to Dashboard
            </Link>

            <ThemeToggle />
          </>

        ) : (

          /* Actions visible to logged-out users */
          <>
            <Link to="/auth?mode=login" className="login-btn">
              Login
            </Link>

            <ThemeToggle />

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


/* =====================================================
   4. EMOTION FEED COMPONENT
   -----------------------------------------------------
   Displays sample emotion indicators and a current
   player-state card on the Home page.
===================================================== */

function EmotionFeed() {

  return (
    <aside className="hero-widgets" aria-label="Emotion status">


      {/* -------------------------------------------------
         4.1 EMOTION STATUS CARD
         -------------------------------------------------
         Displays emotion names and their sample values
         using dynamically generated progress bars.
      ------------------------------------------------- */}

      <div className="glass-card emotion-feed">

        <div className="widget-heading">

          <strong>Live Emotion Feed</strong>

          <span className="live-dot">
            <span className="live-indicator" /> Live
          </span>

        </div>


        {/* Generate an emotion row for each data item */}
        {emotionData.map((emotion) => (

          <div className="emotion-row" key={emotion.name}>

            <span className="emotion-name">
              {emotion.name}
            </span>

            {/* Progress bar representing the emotion value */}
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

            {/* Display the emotion percentage */}
            <strong>{emotion.value}%</strong>

          </div>

        ))}

      </div>


      {/* -------------------------------------------------
         4.2 CURRENT PLAYER STATE CARD
         -------------------------------------------------
         Displays a sample player-state message and
         its corresponding emoji.
      ------------------------------------------------- */}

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


/* =====================================================
   5. HERO COMPONENT
   -----------------------------------------------------
   Displays the main introduction section of EmotiCore.

   Contains:
   - Main headline and description
   - Demo navigation button
   - Key product benefits
   - Hero illustration
   - Emotion Feed widget
===================================================== */

function Hero() {

  return (
    <section className="hero" id="home">

      {/* -------------------------------------------------
         5.1 HERO TEXT CONTENT
         -------------------------------------------------
         Introduces EmotiCore through its headline,
         description and main call-to-action.
      ------------------------------------------------- */}

      <div className="hero-copy">

        <span className="eyebrow">
          ✧ AI-Powered Emotion Adaptive Gaming
        </span>


        {/* Main landing page headline */}
        <h1>
          <span className="heading-black">Gaming That</span>
          <br />
          <span className="heading-gradient">Feels You.</span>
        </h1>


        {/* Short project introduction */}
        <p className="hero-description">
          EmotiCore reads your emotions in real-time and adapts the game
          to match your mind, so you stay in the perfect flow.
        </p>


        {/* Navigation to the Demo page */}
        <div className="hero-actions">

          <Link to="/demo" className="button outline-button">
            <span aria-hidden="true">▷</span> Watch Demo
          </Link>

        </div>


        {/* Key benefits displayed below the main description */}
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


      {/* -------------------------------------------------
         5.2 HERO ARTWORK
         -------------------------------------------------
         Displays the main gamer illustration and
         decorative floating icons.
      ------------------------------------------------- */}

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


        {/* Main gamer illustration */}
        <img
          src="/gamer.png"
          alt="Gamer enjoying an adaptive gaming experience"
          className="gamer-image"
        />

      </div>


      {/* Emotion Feed displayed alongside the hero section */}
      <EmotionFeed />

    </section>
  );
}


/* =====================================================
   6. FEATURES COMPONENT
   -----------------------------------------------------
   Displays the main features of EmotiCore using
   reusable feature cards generated from the features
   data array.
===================================================== */

function Features() {

  /* Get the currently selected application theme */
  const { theme } = useTheme();

  return (
    <section
      className={`features-section features-${theme}`}
      id="features"
    >

      {/* -------------------------------------------------
         6.1 FEATURES SECTION HEADING
         -------------------------------------------------
         Displays the heading and introduction
         for the features section.
      ------------------------------------------------- */}

      <div className="features-heading">

        <span className="features-eyebrow">
          ✧ WHY EMOTICORE?
        </span>

        <h2>
          Features That{" "}
          <span>Gaming Smarter</span>
        </h2>

        <p>
          A more personalized gaming experience through
          player-state awareness.
        </p>

      </div>


      {/* -------------------------------------------------
         6.2 DYNAMIC FEATURE CARDS
         -------------------------------------------------
         Uses map() to generate a card for each feature
         stored in the features array.
      ------------------------------------------------- */}

      <div className="features-grid">

        {features.map((feature) => (

          <article
            className={`feature-card feature-${feature.color}`}
            key={feature.title}
          >

            <div className="feature-card-top">

              {/* Feature icon */}
              <div className="feature-icon">
                {feature.icon}
              </div>

              {/* Feature sequence number */}
              <span className="feature-number">
                {feature.number}
              </span>

            </div>


            {/* Feature title and description */}
            <h3>{feature.title}</h3>

            <p>{feature.description}</p>


            {/* Decorative glow element */}
            <div className="feature-card-glow" />

          </article>

        ))}

      </div>

    </section>
  );
}


/* =====================================================
   7. ENGINE COMPONENT
   -----------------------------------------------------
   Explains the four stages of the EmotiCore engine:
   Detect, Analyze, Adapt and Recommend.
===================================================== */

function Engine() {

  return (
    <section className="engine-section" id="engine">

      {/* Section heading */}
      <div className="section-heading">

        <span className="eyebrow section-eyebrow">
          ✧ HOW IT WORKS
        </span>

        <h2>The EmotiCore Engine</h2>

      </div>


      {/* -------------------------------------------------
         7.1 ENGINE PROCESS STEPS
         -------------------------------------------------
         Dynamically generates each engine step and
         displays an arrow between consecutive steps.
      ------------------------------------------------- */}

      <div className="steps-grid">

        {engineSteps.map((step, index) => (

          <div className="engine-step" key={step.title}>

            {/* Step icon */}
            <div className={`step-icon ${step.color}`}>
              {step.icon}
            </div>

            {/* Step title and description */}
            <h3>{step.title}</h3>

            <p>{step.description}</p>


            {/* Show an arrow except after the final step */}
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


/* =====================================================
   8. STATS COMPONENT
   -----------------------------------------------------
   Displays project highlights and key information
   using reusable statistic cards.
===================================================== */

function Stats() {

  return (
    <section
      className="stats-bar"
      id="stats"
      aria-label="EmotiCore features"
    >

      {/* Generate a statistic card for each data item */}
      {stats.map((stat) => (

        <div className="stat-item" key={stat.label}>

          {/* Statistic icon */}
          <span className={`stat-icon ${stat.color}`}>
            {stat.icon}
          </span>


          {/* Statistic value, heading and description */}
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


/* =====================================================
   9. HOME PAGE COMPONENT
   -----------------------------------------------------
   Main entry component for the EmotiCore landing page.

   Combines Navbar, Hero, Features, Engine and Stats
   components into one complete Home page.
===================================================== */

export default function Home() {

  /* ---------------------------------------------------
     9.1 CURRENT ROUTE LOCATION
     ---------------------------------------------------
     Provides access to the current URL and its hash
     so that the page can handle section navigation.
  --------------------------------------------------- */

  const location = useLocation();


  /* ---------------------------------------------------
     9.2 HANDLE SECTION SCROLLING
     ---------------------------------------------------
     When the URL contains a section hash such as
     #features or #engine, smoothly scroll to that
     section after navigation.
  --------------------------------------------------- */

  useEffect(() => {

    if (location.hash) {

      // Extract the section ID from the URL hash.
      const sectionId = location.hash.substring(1);


      // Wait for the next browser animation frame before scrolling.
      requestAnimationFrame(() => {

        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

      });

    }

  }, [location.hash]);


  /* ---------------------------------------------------
     9.3 HOME PAGE LAYOUT
     ---------------------------------------------------
     Combines all major landing page sections inside
     the main application shell.
  --------------------------------------------------- */

  return (
    <div className="app-shell">

      {/* Main navigation bar */}
      <Navbar />


      {/* Main landing page content */}
      <main>

        <Hero />

        <Features />

        <Engine />

        <Stats />

      </main>

    </div>
  );
}
