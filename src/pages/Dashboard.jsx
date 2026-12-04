
import { Link,  useNavigate } from 'react-router-dom';
import './Dashboard.css';
import { useTheme } from '../context/ThemeContext';
import './Dashboard.css';



const emotionStates = {
  focused: {
    name: 'Focused',
    emoji: '🧠',
    description: 'You seem concentrated and engaged with your current challenge.',
  },

  balanced: {
    name: 'Balanced Flow',
    emoji: '😊',
    description: "You're in the zone! A calm and focused state for the best gaming experience.",
  },

  stressed: {
    name: 'Stressed',
    emoji: '😣',
    description: 'Your stress signals seem elevated. Consider lowering the intensity.',
  },

  fatigued: {
    name: 'Fatigued',
    emoji: '😴',
    description: 'You may be experiencing fatigue. A short break could help.',
  },

  lowEngagement: {
    name: 'Low Engagement',
    emoji: '😶',
    description: 'Your engagement appears low. A different gameplay experience may help.',
  },
};

const currentEmotion = emotionStates.balanced;

const metrics = [
  { icon: '🧠', label: 'Focus', value: 78, color: 'pink' },
  { icon: '🔥', label: 'Stress', value: 22, color: 'rose' },
  { icon: '🌙', label: 'Fatigue', value: 18, color: 'purple' },
  { icon: '💚', label: 'Engagement', value: 85, color: 'green' },
  { icon: '🤖', label: 'AI Confidence', value: 92, color: 'blue' },
];

const activities = [
  {
    icon: '🎮',
    title: 'Played Neon Runner',
    detail: 'High focus · Balanced state',
    time: '2 mins ago',
    color: 'purple',
  },
  {
    icon: '🧠',
    title: 'AI Analyzed Your State',
    detail: 'Balanced Flow detected',
    time: '4 mins ago',
    color: 'pink',
  },
  {
    icon: '▥',
    title: 'Personalized Recommendation',
    detail: 'Slightly higher challenge suggested',
    time: '5 mins ago',
    color: 'blue',
  },
];

function Dashboard() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <main className="em-dashboard">
      <header className="em-navbar">
        <a className="em-brand" href="/">
          <span className="em-brand-logo">♡</span>
          <span className="em-brand-text">
            <strong>EmotiCore</strong>
            <small>Powered by <b>Emotion.</b> Driven by <b>AI.</b></small>
          </span>
        </a>

        <nav className="em-nav">
          <a href="/">Home</a>
         <Link className="selected" to="/dashboard">Dashboard</Link>
          <a href="/calibration">Emotion Engine</a>
          <a href="/dashboard">Game Arena</a>
          <a href="/dashboard">Analytics</a>
          
        </nav>

<button
  className={`theme-toggle ${theme}`}
  onClick={toggleTheme}
  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
>
  <span className="toggle-icon sun">☀️</span>
  <span className="toggle-icon moon">🌙</span>
  <span className="toggle-thumb" />
</button>
       
      </header>

      <section className="em-intro">
        <span className="em-pill">✣ &nbsp; YOUR EMOTICORE DASHBOARD</span>
        <h1>
          Let’s make your gaming
          <br />
          <span>experience smarter.</span>
        </h1>
        <p>
          Understand your current state and discover a gaming experience
          designed around you.
        </p>
      </section>

      <section className="em-current-state">
        <div className="em-state-heading">
          <span className="em-round-icon pink-icon">♥</span>
          <h2>Current Emotion</h2>
 <span className="em-live">
  <i />
  {currentEmotion.status || 'Demo Data'}
</span>
        </div>

        <div className="em-state-body">
          <div className="em-character-art">
            <div className="em-character-orbit" />
            <div className="em-character-face">
  {currentEmotion.emoji}
</div>
            <span className="em-art-spark spark-one">✦</span>
            <span className="em-art-spark spark-two">〰</span>
          </div>

          <div className="em-state-copy">
            <span className="em-mood-symbol">☻</span>
            <div>
              <h3>{currentEmotion.name}</h3>
              <p>{currentEmotion.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="em-metrics" aria-label="Emotion metrics">
        {metrics.map((metric) => (
          <article
            className={`em-metric-card ${metric.color}`}
            key={metric.label}
          >
            <span className="em-metric-icon">{metric.icon}</span>
            <h3>{metric.label}</h3>
            <strong>{metric.value}%</strong>
            <div
              className="em-progress"
              role="progressbar"
              aria-label={metric.label}
              aria-valuenow={metric.value}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span style={{ width: `${metric.value}%` }} />
            </div>
          </article>
        ))}
      </section>

      <section className="em-feature-grid">
        <article className="em-panel em-game-panel">
          <div className="em-panel-heading">
            <span className="em-round-icon blue-icon">🎮</span>
            <h2>Current / Recommended Game</h2>
            <span className="em-heading-spark">✦</span>
          </div>

          <div className="em-game-content">
            <div className="em-game-art">
              <span>NEON</span>
              <strong>RUNNER</strong>
              <div className="em-planet">◉</div>
              <div className="em-game-platform platform-one" />
              <div className="em-game-platform platform-two" />
            </div>

            <div className="em-game-details">
              <h3>Neon Runner</h3>
              <div className="em-tags">
                <span>Action</span>
                <span>Focus</span>
                <span>Reaction</span>
              </div>
              <p>
                A fast-paced challenge to keep your mind sharp and engaged.
              </p>
              <button
                className="em-play-button"
                onClick={() => navigate('/dashboard')}
              >
                Play Now <span>→</span>
              </button>
            </div>
          </div>
        </article>

        <article className="em-panel em-recommendation-panel">
          <div className="em-panel-heading">
            <span className="em-round-icon pink-icon">♧</span>
            <h2>AI Recommendation</h2>
            <span className="em-heading-spark">✦</span>
          </div>

          <div className="em-recommendation-content">
            <span className="em-recommendation-icon">🧠</span>
            <p>
              Since you’re in a focused and balanced state, try a slightly
              faster-paced level in <strong>Neon Runner</strong> to boost
              your engagement!
            </p>
          </div>
          <small className="em-demo-caption">
            Example recommendation · AI not connected yet
          </small>
        </article>
      </section>

      <section className="em-panel em-player-panel">
        <div className="em-panel-heading">
          <span className="em-round-icon purple-icon">▥</span>
          <h2>Current Player State</h2>
          <span className="em-adapting">ϟ &nbsp; Demo Adaptation</span>
        </div>

        <div className="em-player-content">
          <div className="em-radar-section">
            <div className="em-radar">
              <div className="em-radar-ring ring-three" />
              <div className="em-radar-ring ring-two" />
              <div className="em-radar-ring ring-one" />
              <div className="em-radar-shape" />
              <span className="radar-label radar-top">Focus</span>
              <span className="radar-label radar-left">Energy</span>
              <span className="radar-label radar-right">Engagement</span>
              <span className="radar-label radar-bottom-left">Calm</span>
              <span className="radar-label radar-bottom-right">Reaction</span>
            </div>
          </div>

          <div className="em-activity">
            <div className="em-activity-heading">
              <h3><span>◷</span> Recent Activity</h3>
              <button
                onClick={() => navigate('/dashboard')}
                className="em-view-all"
              >
                View All
              </button>
            </div>

            <div className="em-activity-list">
              {activities.map((activity) => (
                <div className="em-activity-item" key={activity.title}>
                  <span className={`em-activity-icon ${activity.color}`}>
                    {activity.icon}
                  </span>
                  <div className="em-activity-copy">
                    <strong>{activity.title}</strong>
                    <p>{activity.detail}</p>
                  </div>
                  <time>{activity.time}</time>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="em-bottom-cta">
        <button
          className="em-journey-button"
          onClick={() => navigate('/calibration')}
        >
          🎮 &nbsp; Start Your Gaming Journey &nbsp; →
        </button>
        <p>✣ &nbsp; Smart Games. Better You.</p>
      </section>

      <footer className="em-dashboard-footer">
        <span>© 2026 EmotiCore</span>
        <span>POWERED BY EMOTION. DRIVEN BY AI.</span>
      </footer>
    </main>
  );
}

export default Dashboard;
