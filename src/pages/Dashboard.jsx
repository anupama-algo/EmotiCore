
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import {
  getGameSessions,
  getTotalGamesPlayed,
} from '../services/gameService';
import './Dashboard.css';

// =====================================================
// 1. STATIC EMOTION DATA
// Contains the different emotion states supported by
// the Dashboard UI.
// =====================================================

const emotionStates = {
  focused: {
    name: 'Focused',
    emoji: '🧠',
    description:
      'You seem concentrated and engaged with your current challenge.',
  },

  balanced: {
    name: 'Balanced Flow',
    emoji: '😊',
    description:
      "You're in the zone! A calm and focused state for the best gaming experience.",
  },

  stressed: {
    name: 'Stressed',
    emoji: '😣',
    description:
      'Your stress signals seem elevated. Consider lowering the intensity.',
  },

  fatigued: {
    name: 'Fatigued',
    emoji: '😴',
    description:
      'You may be experiencing fatigue. A short break could help.',
  },

  lowEngagement: {
    name: 'Low Engagement',
    emoji: '😶',
    description:
      'Your engagement appears low. A different gameplay experience may help.',
  },
};

// Current emotion displayed on the Dashboard.
// Currently uses static demo data.
const currentEmotion = emotionStates.balanced;

// =====================================================
// 2. DASHBOARD METRICS
// Static values used to display emotion-related metrics.
// =====================================================

const metrics = [
  { icon: '🧠', label: 'Focus', value: 78, color: 'pink' },
  { icon: '🔥', label: 'Stress', value: 22, color: 'rose' },
  { icon: '🌙', label: 'Fatigue', value: 18, color: 'purple' },
  { icon: '💚', label: 'Engagement', value: 85, color: 'green' },
  { icon: '🤖', label: 'AI Confidence', value: 92, color: 'blue' },
];

// =====================================================
// 3. STATIC ACTIVITY DATA
// Sample activities defined for the Dashboard.
// =====================================================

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

// =====================================================
// 4. DASHBOARD COMPONENT
// Main component responsible for displaying the
// user's gaming dashboard.
// =====================================================

function Dashboard() {

  // Used for navigation between application pages.
  const navigate = useNavigate();

  // ---------------------------------------------------
  // 4.1 STATE MANAGEMENT
  // ---------------------------------------------------

  // Stores the recent game sessions fetched from the service.
  const [recentGames, setRecentGames] = useState([]);

  // Stores the total number of games played.
  const [totalGames, setTotalGames] = useState(0);

  // Tracks whether dashboard data is still loading.
  const [loading, setLoading] = useState(true);

  // Stores any error encountered while fetching dashboard data.
  const [dashboardError, setDashboardError] = useState('');

  // =====================================================
  // 5. FETCH DASHBOARD DATA
  // Runs once when the Dashboard component mounts.
  // =====================================================

  useEffect(() => {

    // Async function responsible for retrieving game data.
    const fetchDashboardData = async () => {

      try {
        // Start loading and clear previous errors.
        setLoading(true);
        setDashboardError('');

        // Fetch both data sources simultaneously.
        // Promise.all waits for both promises to complete.
        const [gamesResult, totalResult] = await Promise.all([
          getGameSessions(),
          getTotalGamesPlayed(),
        ]);

        // If fetching game sessions returns an error,
        // pass it to the catch block.
        if (gamesResult.error) throw gamesResult.error;

        // Store the fetched game sessions.
        // Use an empty array if no data is returned.
        setRecentGames(gamesResult.data || []);

        // Store the total number of games.
        // Use 0 if the result is null or undefined.
        setTotalGames(totalResult ?? 0);

      } catch (error) {

        // Log the error for debugging.
        console.error('Dashboard data error:', error);

        // Store an error message for the UI.
        setDashboardError(
          error.message || 'Unable to load dashboard data.'
        );

      } finally {

        // Stop the loading state whether the request
        // succeeds or fails.
        setLoading(false);
      }
    };

    // Execute the data-fetching function.
    fetchDashboardData();

  }, []);

  // =====================================================
  // 6. JSX - DASHBOARD PAGE LAYOUT
  // =====================================================

  return (
    <main className="em-dashboard">

      {/* =================================================
          6.1 NAVBAR
          Contains branding, navigation and theme controls.
      ================================================= */}

      <header className="em-navbar">

        {/* Brand logo and application name */}
        <a className="em-brand" href="/">
          <span className="em-brand-logo">♡</span>

          <span className="em-brand-text">
            <strong>EmotiCore</strong>
            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>
          </span>
        </a>

        {/* Navigation links */}
        <nav className="em-nav">
          <a href="/">Home</a>

          <Link className="selected" to="/dashboard">
            Dashboard
          </Link>

          <Link to="/calibration">
            Emotion Engine
          </Link>

          <Link to="/game-arena">
            Game Arena
          </Link>

          <a href="/analytics">Analytics</a>
        </nav>

        {/* Settings page navigation */}
        <Link
          to="/settings"
          className="em-settings-link"
          aria-label="Settings"
          title="Settings"
        >
          ⚙
        </Link>

        {/* Light/Dark theme toggle */}
        <ThemeToggle />

      </header>

      {/* =================================================
          6.2 DASHBOARD INTRODUCTION
          Displays the main dashboard heading and description.
      ================================================= */}

      <section className="em-intro">

        <span className="em-pill">
          ✣ &nbsp; YOUR EMOTICORE DASHBOARD
        </span>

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

      {/* =================================================
          6.3 CURRENT EMOTION SECTION
          Displays the currently selected emotion state.
      ================================================= */}

      <section className="em-current-state">

        <div className="em-state-heading">

          <span className="em-round-icon pink-icon">♥</span>

          <h2>Current Emotion</h2>

          {/* Currently displays Demo Data because
              currentEmotion.status is not defined. */}
          <span className="em-live">
            <i />
            {currentEmotion.status || 'Demo Data'}
          </span>

        </div>

        <div className="em-state-body">

          {/* Emotion illustration */}
          <div className="em-character-art">

            <div className="em-character-orbit" />

            <div className="em-character-face">
              {currentEmotion.emoji}
            </div>

            <span className="em-art-spark spark-one">✦</span>

            <span className="em-character-wave">〰</span>

          </div>

          {/* Emotion name and description */}
          <div className="em-state-copy">

            <span className="em-mood-symbol">☻</span>

            <div>
              <h3>{currentEmotion.name}</h3>
              <p>{currentEmotion.description}</p>
            </div>

          </div>

        </div>
      </section>

      {/* =================================================
          6.4 DASHBOARD STATISTICS
          Displays the total number of games played.
      ================================================= */}

      <section className="em-dashboard-stats">

        <div className="em-stat-card">

          <span>🎮</span>

          <div>
            <p>Total Games Played</p>

            {/* Display different values based on request status:
                Loading  -> ...
                Error    -> --
                Success  -> actual total games */}
            <h2>
              {loading
                ? '...'
                : dashboardError
                  ? '--'
                  : totalGames}
            </h2>
          </div>

        </div>
      </section>

      {/* =================================================
          6.5 EMOTION METRICS
          Displays focus, stress, fatigue, engagement
          and AI confidence indicators.
      ================================================= */}

      <section className="em-metrics" aria-label="Emotion metrics">

        {/* Generate a metric card for every metrics array item. */}
        {metrics.map((metric) => (

          <article
            className={`em-metric-card ${metric.color}`}
            key={metric.label}
          >

            <span className="em-metric-icon">
              {metric.icon}
            </span>

            <h3>{metric.label}</h3>

            <strong>{metric.value}%</strong>

            {/* Visual progress indicator */}
            <div
              className="em-progress"
              role="progressbar"
              aria-label={metric.label}
              aria-valuenow={metric.value}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span
                style={{ width: `${metric.value}%` }}
              />
            </div>

          </article>

        ))}

      </section>

      {/* =================================================
          6.6 PERSONALIZED GAMING INSIGHTS
          Displays sample recommendations and insights.
      ================================================= */}

      <section className="em-insights-panel">

        <div className="em-panel-heading">

          <h2>🧠 Personalized Gaming Insights</h2>

          <span className="em-insight-badge">
            Demo Insights
          </span>

        </div>

        <div className="em-insights-grid">

          {/* Focus recommendation */}
          <div className="em-insight-card">
            <span className="em-insight-icon">🎯</span>

            <h3>Strong Focus</h3>

            <p>
              Your focus indicator is looking strong. Keep maintaining
              a steady gameplay pace.
            </p>
          </div>

          {/* Reaction time recommendation */}
          <div className="em-insight-card">
            <span className="em-insight-icon">⚡</span>

            <h3>Reaction Practice</h3>

            <p>
              Consistent reaction-based challenges can help you
              improve your response time.
            </p>
          </div>

          {/* Break recommendation */}
          <div className="em-insight-card">
            <span className="em-insight-icon">🌿</span>

            <h3>Maintain Balance</h3>

            <p>
              Take short breaks between sessions to maintain
              a comfortable gaming experience.
            </p>
          </div>

        </div>
      </section>

      {/* =================================================
          6.7 GAME ARENA NAVIGATION
          Provides a shortcut to the Game Arena page.
      ================================================= */}

      <section className="em-game-arena-cta">

        <div className="em-arena-content">

          <span className="em-arena-tag">
            🎮 READY TO PLAY?
          </span>

          <h2>
            Enter the <span>Game Arena</span>
          </h2>

          <p>
            Explore exciting games, experience emotion-aware gameplay
            and discover challenges designed around your current state.
          </p>

          {/* Navigate to Game Arena */}
          <Link
            to="/game-arena"
            className="em-arena-button"
          >
            Explore Game Arena <span>→</span>
          </Link>

        </div>

        {/* Decorative gaming illustration */}
        <div className="em-arena-visual">
          <span>🎮</span>
          <div className="em-arena-glow" />
        </div>

      </section>

      {/* =================================================
          6.8 CURRENT PLAYER STATE AND RECENT ACTIVITY
          Displays game sessions fetched from gameService.
      ================================================= */}

      <section className="em-panel em-player-panel">

        <div className="em-panel-heading">

          <span className="em-round-icon purple-icon">
            ▥
          </span>

          <h2>Current Player State</h2>

          <span className="em-adapting">
            ϟ &nbsp; Demo Adaptation
          </span>

        </div>

        <div className="em-player-content">

          <div className="em-activity">

            {/* Recent activity heading */}
            <div className="em-activity-heading">

              <h3>
                <span>◷</span> Recent Activity
              </h3>

              {/* Currently navigates to the same Dashboard route. */}
              <button
                onClick={() => navigate('/dashboard')}
                className="em-view-all"
              >
                View All
              </button>

            </div>

            {/* -------------------------------------------------
                6.8.1 RECENT GAME DATA
                Displays loading, error, empty and success states.
            ------------------------------------------------- */}

            <div className="em-activity-list">

              {/* Case 1: Data is being fetched */}
              {loading ? (

                <p>Loading recent activities...</p>

              ) : dashboardError ? (

                /* Case 2: Data fetching failed */
                <p>Unable to load recent activities.</p>

              ) : recentGames.length === 0 ? (

                /* Case 3: No game sessions are available */
                <p>
                  No games played yet. Start playing to see your activity!
                </p>

              ) : (

                /* Case 4: Display the latest five game sessions */
                recentGames.slice(0, 5).map((game) => (

                  <div
                    className="em-activity-item"
                    key={game.id}
                  >

                    {/* Game icon */}
                    <span className="em-activity-icon purple">
                      🎮
                    </span>

                    {/* Game name, score and duration */}
                    <div className="em-activity-copy">

                      <strong>
                        Played {game.game_name}
                      </strong>

                      <p>
                        Score: {game.score ?? 0} points
                        {' · '}
                        Duration: {game.duration_seconds ?? 0}s
                      </p>

                    </div>

                    {/* Format the session date and time */}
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

      {/* =================================================
          6.9 BOTTOM CALL-TO-ACTION
          Closing message displayed at the bottom of Dashboard.
      ================================================= */}

      <section className="em-bottom-cta">

        <p>✣ &nbsp; Smart Games. Better You.</p>

      </section>

    </main>
  );
}

// =====================================================
// 7. EXPORT
// Makes Dashboard available for routing in App.jsx.
// =====================================================

export default Dashboard;
