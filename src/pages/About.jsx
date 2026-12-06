
import './About.css';
import { Link } from 'react-router-dom';
import { Navbar } from './Home.jsx';

import { useTheme } from '../context/ThemeContext';


function About() {
    const { theme, toggleTheme } = useTheme();
  return (
    <>
    <Navbar />
    <main className="about-page">
        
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

<section className="about-story">
  <div className="story-content">
    <span className="about-eyebrow">OUR STORY</span>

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

  <div className="story-visual">
    <div className="story-visual-glow"></div>

    <div className="story-visual-content">
      <span>THE EMOTICORE IDEA</span>
      <h3>Understand.</h3>
      <h3>Adapt.</h3>
      <h3>Experience.</h3>
    </div>
  </div>
</section>

<section className="about-mission">
  <div className="mission-heading">
    <span className="about-eyebrow">OUR MISSION</span>

    <h2>
      Making Every Gaming
      <span> Experience Personal.</span>
    </h2>

    <p>
      We believe gaming should respond to the player,
      not just the player's actions.
    </p>
  </div>

  <div className="mission-cards">
    <div className="mission-card">
      <span className="mission-icon">◎</span>
      <h3>Understand Players</h3>
      <p>
        Analyze gameplay patterns to estimate focus,
        stress, fatigue and engagement.
      </p>
    </div>

    <div className="mission-card">
      <span className="mission-icon">✧</span>
      <h3>Adapt Experiences</h3>
      <p>
        Adjust gameplay intensity according to
        the estimated player state.
      </p>
    </div>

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

<section className="about-vision">
  <div className="vision-content">
    <span className="about-eyebrow">OUR VISION</span>

    <h2>
      The Future of Gaming
      <span> Is Personal.</span>
    </h2>

    <p>
      We envision a world where games understand individual
      player patterns, respond intelligently and create
      experiences that feel unique to every player.
    </p>

    <div className="vision-highlight">
      <span>UNDERSTAND THE PLAYER.</span>
      <span>TRANSFORM THE EXPERIENCE.</span>
    </div>
  </div>
</section>


<section className="about-cta">
  <span className="about-eyebrow">YOUR EXPERIENCE STARTS HERE</span>

  <h2>
    Ready to Experience
    <span> Gaming Differently?</span>
  </h2>

  <p>
    Step into a gaming experience that responds to your
    gameplay patterns and adapts to you.
  </p>

  <Link to="/auth" className="about-cta-button">
    Get Started <span>→</span>
  </Link>
</section>

    </main>
    
    </>
  );
}

export default About;
