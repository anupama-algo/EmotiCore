
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './AnalyticsPage.css';

const overviewStats = [
  { icon: '🎮', label: 'Total Games Played', value: '12', change: '↑ 20% vs last week', color: 'pink' },
  { icon: '◷', label: 'Total Playtime', value: '2.4 hrs', change: '↑ 15% vs last week', color: 'purple' },
  { icon: '☆', label: 'Average Score', value: '8,450', change: '↑ 12% vs last week', color: 'blue' },
  { icon: '🏆', label: 'Achievements', value: '8', change: '↑ 2 vs last week', color: 'green' },
];

const playedGames = [
  { name: 'Neon Runner', plays: '4 times played', score: '94%', icon: '🏃', image: 'neon' },
  { name: 'Mind Puzzle', plays: '3 times played', score: '88%', icon: '🧩', image: 'puzzle' },
  { name: 'Calm Quest', plays: '2 times played', score: '82%', icon: '🌿', image: 'calm' },
];

const performanceData = [4700, 5900, 6800, 7900, 8700, 9400, 10300];

function AnalyticsPage() {
  const { theme, toggleTheme } = useTheme();

  const [selectedPeriod, setSelectedPeriod] = useState('7 Days');
  const [showMoreInsights, setShowMoreInsights] = useState(false);
  return (
    <main className={`analytics-page theme-${theme}`}>

  
{/* Navbar */}
<header className="analytics-navbar">
  <Link to="/" className="analytics-brand">
    <span className="analytics-brand-icon">♡</span>
    <span>
      <strong>EmotiCore</strong>
      <small>Powered by <b>Emotion.</b> Driven by <b>AI.</b></small>
    </span>
  </Link>

  <nav className="analytics-nav-links">
    <Link to="/">Home</Link>
    <Link to="/dashboard">Dashboard</Link>
    <Link to="/calibration">Emotion Engine</Link>
    <Link to="/game-arena">Game Arena</Link>
    <Link to="/analytics" className="active">Analytics</Link>
  </nav>

  <div className="analytics-nav-actions">
    <Link
  to="/settings"
  className="analytics-settings"
  aria-label="Settings"
  title="Settings"
>
  ⚙
</Link>

    <button
      className="analytics-theme-toggle"
      onClick={toggleTheme}
      type="button"
      aria-label="Toggle theme"
    >
      <span className={theme === 'light' ? 'selected' : ''}>☀️</span>
      <span className={theme === 'dark' ? 'selected' : ''}>🌙</span>
    </button>
  </div>
</header>
 

      {/* Hero */}
      <section className="analytics-hero">
        <span className="analytics-eyebrow">▥ ANALYTICS</span>
        <h1>Your Gaming <span>Analytics</span></h1>
        <p>
          Track your progress, understand your emotions and unlock
          <br className="analytics-desktop-break" />
          your full potential with AI-powered insights.
        </p>
      </section>

      {/* Gaming Overview */}
      <section className="analytics-overview">
        <div className="analytics-card-heading">
          <div className="analytics-heading-icon">🏆</div>
          <div>
            <h2>Your Gaming Overview</h2>
            <p>A snapshot of your progress and emotional balance</p>
          </div>

          <div className="analytics-periods">
  {['7 Days', '30 Days', 'All Time'].map((period) => (
    <button
      key={period}
      className={selectedPeriod === period ? 'selected' : ''}
      onClick={() => setSelectedPeriod(period)}
    >
      {period}
    </button>
  ))}
</div>
        </div>

        <div className="analytics-stats-grid">
          {overviewStats.map((stat) => (
            <article className={`analytics-stat-card ${stat.color}`} key={stat.label}>
              <div className="stat-title">
                <span className="stat-icon">{stat.icon}</span>
                <span>{stat.label}</span>
              </div>
              <strong className="stat-value">{stat.value}</strong>
              <span className="stat-change">{stat.change}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Emotion and Performance Trends */}
      <section className="analytics-trends-grid">

        <article className="analytics-panel emotion-trends">
          <div className="analytics-panel-heading">
            <div className="analytics-heading-icon">🧠</div>
            <div>
              <h2>Emotion Trends</h2>
              <p>How your emotions change over time</p>
            </div>
            <div className="chart-legend">
              <span className="focus-legend">● Focus</span>
              <span className="stress-legend">● Stress</span>
              <span className="engagement-legend">● Engagement</span>
            </div>
          </div>

          <div className="line-chart">
            <div className="chart-y-labels">
              <span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span>
            </div>
            <svg viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="Illustrative emotion trends chart">
              <defs>
                <linearGradient id="focusFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b35ed" stopOpacity=".22" />
                  <stop offset="100%" stopColor="#8b35ed" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="engagementFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#18bd91" stopOpacity=".2" />
                  <stop offset="100%" stopColor="#18bd91" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[20, 65, 110, 155, 200].map(y => (
                <line key={y} x1="0" y1={y} x2="600" y2={y} className="chart-grid-line" />
              ))}
              <path d="M0 65 L100 55 L200 57 L300 35 L400 40 L500 32 L600 20 L600 200 L0 200 Z" fill="url(#focusFill)" />
              <path d="M0 65 L100 55 L200 57 L300 35 L400 40 L500 32 L600 20" className="chart-line focus-line" />
              <path d="M0 130 L100 115 L200 110 L300 85 L400 95 L500 82 L600 80 L600 200 L0 200 Z" fill="url(#engagementFill)" />
              <path d="M0 130 L100 115 L200 110 L300 85 L400 95 L500 82 L600 80" className="chart-line engagement-line" />
              <path d="M0 175 L100 168 L200 174 L300 177 L400 155 L500 165 L600 170" className="chart-line stress-line" />
              {[0, 100, 200, 300, 400, 500, 600].map((x, i) => (
  <g key={x}>
    <circle
      cx={x}
      cy={[65,55,57,35,40,32,20][i]}
      r="3.5"
      className="focus-point"
    >
      <title>{`Day ${i + 1} - Focus: ${[75,81,79,92,89,93,100][i]}%`}</title>
    </circle>

    <circle
      cx={x}
      cy={[130,115,110,85,95,82,80][i]}
      r="3.5"
      className="engagement-point"
    >
      <title>{`Day ${i + 1} - Engagement: ${[39,47,50,64,58,66,67][i]}%`}</title>
    </circle>

    <circle
      cx={x}
      cy={[175,168,174,177,155,165,170][i]}
      r="3.5"
      className="stress-point"
    >
      <title>{`Day ${i + 1} - Stress: ${[14,18,14,13,25,19,17][i]}%`}</title>
    </circle>
  </g>
))}
            </svg>
            <div className="chart-x-labels">
              {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'].map(day => <span key={day}>{day}</span>)}
            </div>
          </div>
        </article>

        <article className="analytics-panel performance-trend">
          <div className="analytics-panel-heading">
            <div className="analytics-heading-icon">🚀</div>
            <div>
              <h2>Performance Trend</h2>
              <p>Your gaming performance over time</p>
            </div>
          </div>

          <div className="bar-chart">
            <div className="bar-y-labels">
              <span>10,000</span><span>8,000</span><span>6,000</span><span>4,000</span><span>2,000</span><span>0</span>
            </div>
            <div className="bar-chart-content">
              {performanceData.map((value, index) => (
                <div className="bar-column" key={index}>
                  {index === 6 && <span className="bar-tooltip">8,450</span>}
                  <div className="bar" style={{ height: `${(value / 11000) * 100}%` }} />
                  <span>Day {index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* More Analytics */}
      <section className="analytics-details-grid">

        <article className="analytics-panel emotion-performance">
          <div className="analytics-panel-heading">
            <div className="analytics-heading-icon">♡</div>
            <div>
              <h2>Emotion vs Performance</h2>
              <p>How your emotions impact your gaming results</p>
            </div>
          </div>
          <div className="scatter-chart">
            <div className="scatter-y-title">Performance Score</div>
            <div className="scatter-plot">
              {[0, 25, 50, 75, 100].map(value => <span className="scatter-y-tick" key={value}>{value}</span>)}
              <i style={{left:'12%',bottom:'15%'}} />
              <i style={{left:'20%',bottom:'30%'}} />
              <i style={{left:'33%',bottom:'40%'}} />
              <i style={{left:'48%',bottom:'35%'}} />
              <i style={{left:'58%',bottom:'55%'}} />
              <i style={{left:'72%',bottom:'70%'}} />
              <i style={{left:'83%',bottom:'83%'}} />
              <div className="scatter-insight">Best Performance<br />High Focus +<br />Low Stress</div>
            </div>
            <div className="scatter-x-labels"><span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span></div>
            <div className="scatter-x-title">Focus Level</div>
          </div>
        </article>

        <article className="analytics-panel most-played">
          <div className="analytics-panel-heading">
            <div className="analytics-heading-icon">🎮</div>
            <div>
              <h2>Most Played Games</h2>
              <p>Your favourite games</p>
            </div>
          </div>

          <div className="played-games-list">
            {playedGames.map((game, index) => (
              <div className="played-game-item" key={game.name}>
                <span className="played-rank">{index + 1}</span>
                <span className={`played-game-image ${game.image}`}>{game.icon}</span>
                <div className="played-game-info">
                  <strong>{game.name}</strong>
                  <small>{game.plays}</small>
                </div>
                <span className="played-game-score">{game.score}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="analytics-panel best-game">
          <div className="best-game-heading">
            <div className="analytics-heading-icon">♛</div>
            <h2>Best Performing Game</h2>
            <span>🏆 Top Pick</span>
          </div>
          <div className="best-game-main">
            <div className="best-game-image">🏃</div>
            <div>
              <h3>Neon Runner</h3>
              <p>Your highest score and best focus level!</p>
            </div>
          </div>
          <div className="best-game-stats">
            <div><strong>☆ 94%</strong><span>Match</span></div>
            <div><strong>🏆 8,450</strong><span>High Score</span></div>
            <div><strong>◷ 5:00</strong><span>Avg Time</span></div>
          </div>
        </article>
      </section>

      {/* AI Insights */}
      <section className="analytics-insights">
        <div className="analytics-panel-heading">
          <div className="analytics-heading-icon">🧠</div>
          <div>
            <h2>AI Insights</h2>
            <p>Personalized insights for your growth</p>
          </div>
          <span className="ai-powered-label">✦ Powered by Emotion AI</span>
        </div>

        <div className="insights-grid">
         <article className="insight-box">
  <h3>💡 Key Insights</h3>
  <p>✓ Your focus is 18% higher during puzzle games.</p>
  <p>✓ You perform best when stress levels are below 30%.</p>
  <p>✓ Your engagement increases with fast-paced challenges.</p>
  <p>✓ You show consistent improvement in reaction time.</p>

  {showMoreInsights && (
    <div className="extra-insights">
      <p>✓ Regular gaming sessions may help you maintain consistency.</p>
      <p>✓ Try balancing focus-based and relaxation games.</p>
    </div>
  )}

  <button
    className="read-insights-btn"
    onClick={() => setShowMoreInsights(!showMoreInsights)}
  >
    {showMoreInsights ? 'Show Less ↑' : 'Read More ↓'}
  </button>
</article>

          <article className="insight-box growth-box">
            <h3>↗ Growth Recommendation</h3>
            <p>
              Try playing more relaxation games to maintain your calm
              state and further improve focus and memory.
            </p>
            <Link to="/game-arena">Explore Games →</Link>
          </article>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="analytics-bottom-cta">
        <span className="cta-trophy">🏆</span>
        <div>
          <h2>Track Your Progress. Improve Your Game.</h2>
          <p>Let AI guide you to a smarter, calmer and more focused gaming experience.</p>
        </div>
        <Link to="/game-arena">Back to Game Arena →</Link>
      </section>

      <p className="analytics-demo-note">
        Demo analytics · Illustrative sample data, not actual emotion measurements
      </p>
    </main>
  );
}

export default AnalyticsPage;
