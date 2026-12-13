
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Dashboard.css';
import ThemeToggle from '../components/ThemeToggle';
import { getGameSessions, getTotalGamesPlayed } from '../services/gameService';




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
  
  const [recentGames, setRecentGames] = useState([]);
const [totalGames, setTotalGames] = useState(0);
const [loading, setLoading] = useState(true);
const [dashboardError, setDashboardError] = useState('');

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setDashboardError('');

      const [gamesResult, totalResult] = await Promise.all([
        getGameSessions(),
        getTotalGamesPlayed()
      ]);

      if (gamesResult.error) throw gamesResult.error;

      setRecentGames(gamesResult.data || []);
      setTotalGames(totalResult ?? 0);
    } catch (error) {
      console.error('Dashboard data error:', error);
      setDashboardError(error.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);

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
          <Link to="/calibration">Emotion Engine</Link>
          <Link to="/game-arena">Game Arena</Link>
          <a href="/analytics">Analytics</a>
          
        </nav>

<Link
  to="/settings"
  className="em-settings-link"
  aria-label="Settings"
  title="Settings"
>
  ⚙
</Link>

<ThemeToggle />
       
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
            <span className="em-character-wave">〰</span>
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
       <section className="em-dashboard-stats">
  <div className="em-stat-card">
    <span>🎮</span>
    <div>
      <p>Total Games Played</p>
      <h2>
        {loading ? '...' : dashboardError ? '--' : totalGames}
      </h2>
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

     

{/* Personalized Gaming Insights */}
<section className="em-insights-panel">
  <div className="em-panel-heading">
    <h2>🧠 Personalized Gaming Insights</h2>
    <span className="em-insight-badge">Demo Insights</span>
  </div>

  <div className="em-insights-grid">
    <div className="em-insight-card">
      <span className="em-insight-icon">🎯</span>
      <h3>Strong Focus</h3>
      <p>Your focus indicator is looking strong. Keep maintaining a steady gameplay pace.</p>
    </div>

    <div className="em-insight-card">
      <span className="em-insight-icon">⚡</span>
      <h3>Reaction Practice</h3>
      <p>Consistent reaction-based challenges can help you improve your response time.</p>
    </div>

    <div className="em-insight-card">
      <span className="em-insight-icon">🌿</span>
      <h3>Maintain Balance</h3>
      <p>Take short breaks between sessions to maintain a comfortable gaming experience.</p>
    </div>
  </div>
</section>


{/* Game Arena Navigation Card */}
<section className="em-game-arena-cta">
  <div className="em-arena-content">
    <span className="em-arena-tag">🎮 READY TO PLAY?</span>
    <h2>Enter the <span>Game Arena</span></h2>
    <p>
      Explore exciting games, experience emotion-aware gameplay
      and discover challenges designed around your current state.
    </p>

    <Link to="/game-arena" className="em-arena-button">
      Explore Game Arena <span>→</span>
    </Link>
  </div>

  <div className="em-arena-visual">
    <span>🎮</span>
    <div className="em-arena-glow"></div>
  </div>
</section>


      <section className="em-panel em-player-panel">
        <div className="em-panel-heading">
          <span className="em-round-icon purple-icon">▥</span>
          <h2>Current Player State</h2>
          <span className="em-adapting">ϟ &nbsp; Demo Adaptation</span>
        </div>

        <div className="em-player-content">
         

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

  {loading ? (
    <p>Loading recent activities...</p>

  ) : dashboardError ? (
    <p>Unable to load recent activities.</p>

  ) : recentGames.length === 0 ? (
    <p>No games played yet. Start playing to see your activity!</p>

  ) : (
    recentGames.slice(0, 5).map((game) => (
      <div className="em-activity-item" key={game.id}>

        <span className="em-activity-icon purple">
          🎮
        </span>

        <div className="em-activity-copy">
          <strong>Played {game.game_name}</strong>

          <p>
            Score: {game.score ?? 0} points
            {' · '}
            Duration: {game.duration_seconds ?? 0}s
          </p>
        </div>

        <time>
          {new Date(game.played_at).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: 'numeric',
            minute: '2-digit',
          })}
        </time>

      </div>
    ))
  )}

</div>
          </div>
        </div>
      </section>

      <section className="em-bottom-cta">
       
        <p>✣ &nbsp; Smart Games. Better You.</p>
      </section>

     
    </main>
  );
}

export default Dashboard;
