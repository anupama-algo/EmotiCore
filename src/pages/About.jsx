
 // ============================================================
 // 1. IMPORTS
 // ============================================================

// Page-specific CSS styles.
import './About.css';

// Link is used for navigation without reloading the page.
import { Link } from 'react-router-dom';

// Reuse the Navbar component from Home.jsx.
import { Navbar } from './Home.jsx';


// ============================================================
// 2. ABOUT PAGE COMPONENT
// ============================================================

function About() {

  // ==========================================================
  // 3. PAGE LAYOUT
  // ==========================================================

  return (
    <>

      {/* ------------------------------------------------------
          3.1 NAVIGATION BAR
      ------------------------------------------------------- */}

      {/* Reusing the existing application Navbar. */}
      <Navbar />


      <main className="about-page">


        {/* ====================================================
            4. ABOUT HERO SECTION
        ===================================================== */}

        {/* Main introduction displayed at the top of the page. */}
        <section className="about-hero">

          <div className="about-hero-content">

            <span className="about-eyebrow">
              BEYOND TRADITIONAL GAMING
            </span>

            <h1>
              Gaming That
              <span> Understands You.</span>
            </h1>

            <p>
              A new kind of gaming experience — built around
              the player, not just the game.
            </p>

          </div>

        </section>


        {/* ====================================================
            5. OUR STORY SECTION
        ===================================================== */}

        {/* Explains why EmotiCore was created. */}
        <section className="about-story">

          {/* Story text */}
          <div className="story-content">

            <span className="about-eyebrow">
              OUR STORY
            </span>

            <h2>
              More Than Just
              <span> A Game.</span>
            </h2>

            <p>
              Every player is different. Some thrive on challenges,
              while others need a balanced and comfortable experience.
              But traditional games often follow the same experience
              for everyone.
            </p>

            <p>
              That's where EmotiCore comes in. We are building a
              gaming experience that understands player behavior,
              estimates player states and responds through adaptive
              gameplay and personalized recommendations.
            </p>

          </div>


          {/* Visual representation of the EmotiCore idea */}
          <div className="story-visual">

            {/* Decorative glow element */}
            <div className="story-visual-glow"></div>

            <div className="story-visual-content">

              <span>THE EMOTICORE IDEA</span>

              <h3>Understand.</h3>
              <h3>Adapt.</h3>
              <h3>Experience.</h3>

            </div>

          </div>

        </section>


        {/* ====================================================
            6. OUR MISSION SECTION
        ===================================================== */}

        <section className="about-mission">

          {/* Mission introduction */}
          <div className="mission-heading">

            <span className="about-eyebrow">
              OUR MISSION
            </span>

            <h2>
              Making Every Gaming
              <span> Experience Personal.</span>
            </h2>

            <p>
              We believe gaming should respond to the player,
              not just the player's actions.
            </p>

          </div>


          {/* Three mission cards */}
          <div className="mission-cards">


            {/* Card 1: Understand Players */}
            <div className="mission-card">

              <span className="mission-icon">◎</span>

              <h3>Understand Players</h3>

              <p>
                Analyze gameplay patterns to estimate focus,
                stress, fatigue and engagement.
              </p>

            </div>


            {/* Card 2: Adapt Experiences */}
            <div className="mission-card">

              <span className="mission-icon">✧</span>

              <h3>Adapt Experiences</h3>

              <p>
                Adjust gameplay intensity according to
                the estimated player state.
              </p>

            </div>


            {/* Card 3: Guide Better Play */}
            <div className="mission-card">

              <span className="mission-icon">☆</span>

              <h3>Guide Better Play</h3>

              <p>
                Offer personalized recommendations
                for a more balanced gaming experience.
              </p>

            </div>

          </div>

        </section>


        {/* ====================================================
            7. OUR VISION SECTION
        ===================================================== */}

        <section className="about-vision">

          <div className="vision-content">

            <span className="about-eyebrow">
              OUR VISION
            </span>

            <h2>
              The Future of Gaming
              <span> Is Personal.</span>
            </h2>

            <p>
              We envision a world where games understand individual
              player patterns, respond intelligently and create
              experiences that feel unique to every player.
            </p>


            {/* Highlighted vision statements */}
            <div className="vision-highlight">

              <span>UNDERSTAND THE PLAYER.</span>

              <span>TRANSFORM THE EXPERIENCE.</span>

            </div>

          </div>

        </section>


        {/* ====================================================
            8. CALL TO ACTION (CTA) SECTION
        ===================================================== */}

        {/* Encourages visitors to get started with EmotiCore. */}
        <section className="about-cta">

          <span className="about-eyebrow">
            YOUR EXPERIENCE STARTS HERE
          </span>

          <h2>
            Ready to Experience
            <span> Gaming Differently?</span>
          </h2>

          <p>
            Step into a gaming experience that responds to your
            gameplay patterns and adapts to you.
          </p>


          {/* Navigate to the authentication page. */}
          <Link to="/auth" className="about-cta-button">

            Get Started <span>→</span>

          </Link>

        </section>


      </main>

    </>
  );
}


// ============================================================
// 9. EXPORT
// ============================================================

export default About;
