
// ============================================================
// 1. IMPORTS
// ============================================================

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

import './AnalyticsPage.css';


// ============================================================
// 2. ANALYTICS SAMPLE DATA
// ============================================================

// Contains illustrative analytics for three time periods.
// This data is currently hardcoded, not fetched from Supabase.

const analyticsData = {

  // ----------------------------------------------------------
  // 2.1 LAST 7 DAYS
  // ----------------------------------------------------------

  '7 Days': {

    stats: [
      {
        icon: '🎮',
        label: 'Total Games Played',
        value: '12',
        change: '↑ 20% vs previous period',
        color: 'pink',
      },
      {
        icon: '◷',
        label: 'Total Playtime',
        value: '2.4 hrs',
        change: '↑ 15% vs previous period',
        color: 'purple',
      },
      {
        icon: '☆',
        label: 'Average Score',
        value: '8,450',
        change: '↑ 12% vs previous period',
        color: 'blue',
      },
      {
        icon: '🏆',
        label: 'Achievements',
        value: '8',
        change: '↑ 2 vs previous period',
        color: 'green',
      },
    ],

    // Performance values used in the bar chart.
    performance: [
      4700, 5900, 6800, 7900, 8700, 9400, 10300,
    ],

    // Labels displayed below the charts.
    labels: [
      'Day 1',
      'Day 2',
      'Day 3',
      'Day 4',
      'Day 5',
      'Day 6',
      'Day 7',
    ],

    // Illustrative emotion percentages.
    emotions: {
      focus: [75, 81, 79, 92, 89, 93, 100],
      engagement: [39, 47, 50, 64, 58, 66, 67],
      stress: [14, 18, 14, 13, 25, 19, 17],
    },

    // Most-played games during this period.
    games: [
      {
        name: 'Neon Runner',
        plays: '4 times played',
        score: '94%',
        icon: '🏃',
        image: 'neon',
      },
      {
        name: 'Mind Puzzle',
        plays: '3 times played',
        score: '88%',
        icon: '🧩',
        image: 'puzzle',
      },
      {
        name: 'Calm Quest',
        plays: '2 times played',
        score: '82%',
        icon: '🌿',
        image: 'calm',
      },
    ],
  },


  // ----------------------------------------------------------
  // 2.2 LAST 30 DAYS
  // ----------------------------------------------------------

  '30 Days': {

    stats: [
      {
        icon: '🎮',
        label: 'Total Games Played',
        value: '46',
        change: '↑ 28% vs previous period',
        color: 'pink',
      },
      {
        icon: '◷',
        label: 'Total Playtime',
        value: '9.8 hrs',
        change: '↑ 19% vs previous period',
        color: 'purple',
      },
      {
        icon: '☆',
        label: 'Average Score',
        value: '8,120',
        change: '↑ 9% vs previous period',
        color: 'blue',
      },
      {
        icon: '🏆',
        label: 'Achievements',
        value: '14',
        change: '↑ 4 vs previous period',
        color: 'green',
      },
    ],

    performance: [
      5200, 6100, 5700, 7200, 7600,
      8300, 9100, 8800, 9700, 10400,
    ],

    labels: [
      '1–3',
      '4–6',
      '7–9',
      '10–12',
      '13–15',
      '16–18',
      '19–21',
      '22–24',
      '25–27',
      '28–30',
    ],

    emotions: {
      focus: [68, 72, 70, 76, 79, 74, 82, 85, 88, 91],
      engagement: [42, 45, 48, 51, 55, 53, 59, 62, 65, 69],
      stress: [24, 22, 26, 21, 19, 23, 18, 17, 16, 14],
    },

    games: [
      {
        name: 'Neon Runner',
        plays: '16 times played',
        score: '92%',
        icon: '🏃',
        image: 'neon',
      },
      {
        name: 'Mind Puzzle',
        plays: '12 times played',
        score: '89%',
        icon: '🧩',
        image: 'puzzle',
      },
      {
        name: 'Calm Quest',
        plays: '9 times played',
        score: '85%',
        icon: '🌿',
        image: 'calm',
      },
    ],
  },


  // ----------------------------------------------------------
  // 2.3 ALL-TIME ANALYTICS
  // ----------------------------------------------------------

  'All Time': {

    stats: [
      {
        icon: '🎮',
        label: 'Total Games Played',
        value: '128',
        change: 'Across all sessions',
        color: 'pink',
      },
      {
        icon: '◷',
        label: 'Total Playtime',
        value: '31.6 hrs',
        change: 'Across all sessions',
        color: 'purple',
      },
      {
        icon: '☆',
        label: 'Average Score',
        value: '7,980',
        change: 'Lifetime average',
        color: 'blue',
      },
      {
        icon: '🏆',
        label: 'Achievements',
        value: '26',
        change: 'Total unlocked',
        color: 'green',
      },
    ],

    performance: [
      4100, 4900, 5600, 6200, 7000, 7600,
      8200, 7900, 9000, 9800, 10400, 10800,
    ],

    labels: [
      'Jan', 'Feb', 'Mar', 'Apr',
      'May', 'Jun', 'Jul', 'Aug',
      'Sep', 'Oct', 'Nov', 'Dec',
    ],

    emotions: {
      focus: [58, 62, 65, 67, 71, 69, 75, 78, 81, 84, 88, 92],
      engagement: [35, 39, 42, 45, 48, 51, 54, 56, 60, 63, 66, 70],
      stress: [31, 29, 27, 28, 25, 26, 23, 22, 20, 19, 17, 15],
    },

    games: [
      {
        name: 'Neon Runner',
        plays: '42 times played',
        score: '95%',
        icon: '🏃',
        image: 'neon',
      },
      {
        name: 'Mind Puzzle',
        plays: '36 times played',
        score: '91%',
        icon: '🧩',
        image: 'puzzle',
      },
      {
        name: 'Calm Quest',
        plays: '28 times played',
        score: '87%',
        icon: '🌿',
        image: 'calm',
      },
    ],
  },
};


// ============================================================
// 3. CHART HELPER FUNCTIONS
// ============================================================


// ------------------------------------------------------------
// 3.1 GENERATE SVG LINE PATH
// ------------------------------------------------------------

// Converts an array of numerical values into SVG path commands.
// The resulting path can be used to draw a line chart.
const buildLinePath = (
  values,
  width = 600,
  height = 180
) => {

  // Find the maximum value, with a minimum scale of 100.
  const max = Math.max(100, ...values);

  return values.map((value, index) => {

    // Calculate horizontal position of the current point.
    const x = values.length === 1
      ? 0
      : (index / (values.length - 1)) * width;

    // Calculate vertical position of the current point.
    const y = height - (value / max) * (height - 10);

    // First point uses M (Move).
    // Remaining points use L (Line).
    return `${index === 0 ? 'M' : 'L'}${x} ${y}`;

  }).join(' ');
};


// ------------------------------------------------------------
// 3.2 GENERATE SVG AREA PATH
// ------------------------------------------------------------

// Extends the line path down to the bottom of the chart
// to create a filled area below the line.
const buildAreaPath = (values) =>
  `${buildLinePath(values)} L600 200 L0 200 Z`;


// ============================================================
// 4. MAIN ANALYTICS COMPONENT
// ============================================================

function AnalyticsPage() {

  // Get the current theme and theme-switching function.
  const { theme, toggleTheme } = useTheme();


  // ----------------------------------------------------------
  // 4.1 COMPONENT STATE
  // ----------------------------------------------------------

  // Selected analytics time period.
  const [selectedPeriod, setSelectedPeriod] = useState('7 Days');

  // Controls whether additional insights are visible.
  const [showMoreInsights, setShowMoreInsights] = useState(false);


  // ----------------------------------------------------------
  // 4.2 DERIVED DATA
  // ----------------------------------------------------------

  // Get the data corresponding to the selected period.
  const currentData = analyticsData[selectedPeriod];

  // Extract different sections from the selected data.
  const overviewStats = currentData.stats;
  const playedGames = currentData.games;
  const performanceData = currentData.performance;
  const emotionData = currentData.emotions;
  const chartLabels = currentData.labels;


  // Find the game with the highest score.
  // parseInt converts percentage strings into numbers
  // before sorting them in descending order.
  const bestGame = [...playedGames].sort(
    (a, b) =>
      Number.parseInt(b.score, 10) -
      Number.parseInt(a.score, 10)
  )[0];


  // Set the maximum scale for the performance chart.
  const performanceMax = Math.max(
    11000,
    ...performanceData
  );


  // ==========================================================
  // 5. JSX - ANALYTICS PAGE
  // ==========================================================

  return (

    <main className={`analytics-page theme-${theme}`}>

      {/* ======================================================
          5.1 NAVBAR
      ======================================================= */}

      <header className="analytics-navbar">

        {/* Brand and home navigation */}
        <Link to="/" className="analytics-brand">

          <span className="analytics-brand-icon">
            ♡
          </span>

          <span>

            <strong>EmotiCore</strong>

            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>

          </span>

        </Link>


        {/* Main navigation links */}
        <nav className="analytics-nav-links">

          <Link to="/">Home</Link>

          <Link to="/dashboard">Dashboard</Link>

          <Link to="/calibration">Emotion Engine</Link>

          <Link to="/game-arena">Game Arena</Link>

          <Link to="/analytics" className="active">
            Analytics
          </Link>

        </nav>


        {/* Settings and theme controls */}
        <div className="analytics-nav-actions">

          <Link
            to="/settings"
            className="analytics-settings"
            aria-label="Settings"
            title="Settings"
          >
            ⚙
          </Link>


          {/* Toggle between light and dark themes */}
          <button
            className="analytics-theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label="Toggle theme"
          >

            <span className={theme === 'light' ? 'selected' : ''}>
              ☀️
            </span>

            <span className={theme === 'dark' ? 'selected' : ''}>
              🌙
            </span>

          </button>

        </div>

      </header>


      {/* ======================================================
          5.2 HERO SECTION
      ======================================================= */}

      <section className="analytics-hero">

        <span className="analytics-eyebrow">
          ▥ ANALYTICS
        </span>

        <h1>
          Your Gaming <span>Analytics</span>
        </h1>

        <p>
          Track your progress, understand your emotions and unlock
          <br className="analytics-desktop-break" />
          your full potential with AI-powered insights.
        </p>

      </section>


      {/* ======================================================
          5.3 GAMING OVERVIEW
      ======================================================= */}

      <section className="analytics-overview">

        <div className="analytics-card-heading">

          <div className="analytics-heading-icon">
            🏆
          </div>

          <div>

            <h2>Your Gaming Overview</h2>

            <p>
              A snapshot of your progress and emotional balance
            </p>

          </div>


          {/* ----------------------------------------------------
              5.3.1 TIME PERIOD SELECTOR
          ----------------------------------------------------- */}

          <div
            className="analytics-periods"
            role="group"
            aria-label="Select analytics period"
          >

            {['7 Days', '30 Days', 'All Time'].map((period) => (

              <button
                key={period}

                className={
                  selectedPeriod === period ? 'selected' : ''
                }

                onClick={() => setSelectedPeriod(period)}
              >
                {period}
              </button>

            ))}

          </div>

        </div>


        {/* ----------------------------------------------------
            5.3.2 OVERVIEW STATISTICS CARDS
        ----------------------------------------------------- */}

        <div className="analytics-stats-grid">

          {overviewStats.map((stat) => (

            <article
              className={`analytics-stat-card ${stat.color}`}
              key={stat.label}
            >

              <div className="stat-title">

                <span className="stat-icon">
                  {stat.icon}
                </span>

                <span>{stat.label}</span>

              </div>

              <strong className="stat-value">
                {stat.value}
              </strong>

              <span className="stat-change">
                {stat.change}
              </span>

            </article>

          ))}

        </div>

      </section>


      {/* ======================================================
          5.4 EMOTION AND PERFORMANCE TRENDS
      ======================================================= */}

      <section className="analytics-trends-grid">


        {/* ----------------------------------------------------
            5.4.1 EMOTION TRENDS LINE CHART
        ----------------------------------------------------- */}

        <article className="analytics-panel emotion-trends">

          <div className="analytics-panel-heading">

            <div className="analytics-heading-icon">
              🧠
            </div>

            <div>

              <h2>Emotion Trends</h2>

              <p>
                How your emotions change over time
              </p>

            </div>


            {/* Chart legend */}
            <div className="chart-legend">

              <span className="focus-legend">
                ● Focus
              </span>

              <span className="stress-legend">
                ● Stress
              </span>

              <span className="engagement-legend">
                ● Engagement
              </span>

            </div>

          </div>


          <div className="line-chart">

            {/* Y-axis percentage labels */}
            <div className="chart-y-labels">

              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>

            </div>


            {/* SVG chart */}
            <svg
              viewBox="0 0 600 220"
              preserveAspectRatio="none"
              role="img"
              aria-label="Illustrative emotion trends chart for selected period"
            >

              <defs>

                {/* Gradient used below the focus line */}
                <linearGradient
                  id="focusFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#8b35ed"
                    stopOpacity=".22"
                  />

                  <stop
                    offset="100%"
                    stopColor="#8b35ed"
                    stopOpacity="0"
                  />

                </linearGradient>


                {/* Gradient used below the engagement line */}
                <linearGradient
                  id="engagementFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#18bd91"
                    stopOpacity=".2"
                  />

                  <stop
                    offset="100%"
                    stopColor="#18bd91"
                    stopOpacity="0"
                  />

                </linearGradient>

              </defs>


              {/* Horizontal grid lines */}
              {[20, 65, 110, 155, 200].map((y) => (

                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="600"
                  y2={y}
                  className="chart-grid-line"
                />

              ))}


              {/* Focus area and line */}
              <path
                d={buildAreaPath(emotionData.focus)}
                fill="url(#focusFill)"
              />

              <path
                d={buildLinePath(emotionData.focus)}
                className="chart-line focus-line"
              />


              {/* Engagement area and line */}
              <path
                d={buildAreaPath(emotionData.engagement)}
                fill="url(#engagementFill)"
              />

              <path
                d={buildLinePath(emotionData.engagement)}
                className="chart-line engagement-line"
              />


              {/* Stress line */}
              <path
                d={buildLinePath(emotionData.stress)}
                className="chart-line stress-line"
              />


              {/* ------------------------------------------------
                  Chart data points and tooltips
              ------------------------------------------------- */}

              {emotionData.focus.map((value, index) => {

                // Calculate the horizontal coordinate.
                const x = emotionData.focus.length === 1
                  ? 0
                  : (
                      index /
                      (emotionData.focus.length - 1)
                    ) * 600;


                // Convert percentage values into SVG coordinates.
                const yFor = (point) =>
                  180 - (point / 100) * 170;


                return (

                  <g key={`${selectedPeriod}-${index}`}>

                    {/* Focus data point */}
                    <circle
                      cx={x}
                      cy={yFor(value)}
                      r="3.5"
                      className="focus-point"
                    >
                      <title>
                        {`${chartLabels[index]} - Focus: ${value}%`}
                      </title>
                    </circle>


                    {/* Engagement data point */}
                    <circle
                      cx={x}
                      cy={yFor(emotionData.engagement[index])}
                      r="3.5"
                      className="engagement-point"
                    >
                      <title>
                        {`${chartLabels[index]} - Engagement: ${emotionData.engagement[index]}%`}
                      </title>
                    </circle>


                    {/* Stress data point */}
                    <circle
                      cx={x}
                      cy={yFor(emotionData.stress[index])}
                      r="3.5"
                      className="stress-point"
                    >
                      <title>
                        {`${chartLabels[index]} - Stress: ${emotionData.stress[index]}%`}
                      </title>
                    </circle>

                  </g>

                );
              })}

            </svg>


            {/* X-axis labels */}
            <div className="chart-x-labels">

              {chartLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}

            </div>

          </div>

        </article>


        {/* ----------------------------------------------------
            5.4.2 PERFORMANCE BAR CHART
        ----------------------------------------------------- */}

        <article className="analytics-panel performance-trend">

          <div className="analytics-panel-heading">

            <div className="analytics-heading-icon">
              🚀
            </div>

            <div>

              <h2>Performance Trend</h2>

              <p>
                Your gaming performance over time
              </p>

            </div>

          </div>


          <div className="bar-chart">

            {/* Y-axis score labels */}
            <div className="bar-y-labels">

              <span>10,000</span>
              <span>8,000</span>
              <span>6,000</span>
              <span>4,000</span>
              <span>2,000</span>
              <span>0</span>

            </div>


            {/* Generate a bar for every performance value */}
            <div className="bar-chart-content">

              {performanceData.map((value, index) => (

                <div
                  className="bar-column"
                  key={`${selectedPeriod}-${index}`}
                >

                  {/* Show tooltip on the last bar */}
                  {index === performanceData.length - 1 && (

                    <span className="bar-tooltip">
                      {value.toLocaleString('en-IN')}
                    </span>

                  )}


                  {/* Bar height is calculated from its value */}
                  <div
                    className="bar"
                    style={{
                      height: `${(value / performanceMax) * 100}%`,
                    }}
                  />


                  {/* Period label */}
                  <span>{chartLabels[index]}</span>

                </div>

              ))}

            </div>

          </div>

        </article>

      </section>


      {/* ======================================================
          5.5 DETAILED ANALYTICS
      ======================================================= */}

      <section className="analytics-details-grid">


        {/* ----------------------------------------------------
            5.5.1 EMOTION VS PERFORMANCE SCATTER CHART
        ----------------------------------------------------- */}

        <article className="analytics-panel emotion-performance">

          <div className="analytics-panel-heading">

            <div className="analytics-heading-icon">
              ♡
            </div>

            <div>

              <h2>Emotion vs Performance</h2>

              <p>
                How your emotions impact your gaming results
              </p>

            </div>

          </div>


          <div className="scatter-chart">

            <div className="scatter-y-title">
              Performance Score
            </div>


            <div className="scatter-plot">

              {/* Y-axis labels */}
              {[0, 25, 50, 75, 100].map((value) => (

                <span
                  className="scatter-y-tick"
                  key={value}
                >
                  {value}
                </span>

              ))}


              {/* Illustrative scatter points */}
              <i style={{ left: '12%', bottom: '15%' }} />
              <i style={{ left: '20%', bottom: '30%' }} />
              <i style={{ left: '33%', bottom: '40%' }} />
              <i style={{ left: '48%', bottom: '35%' }} />
              <i style={{ left: '58%', bottom: '55%' }} />
              <i style={{ left: '72%', bottom: '70%' }} />
              <i style={{ left: '83%', bottom: '83%' }}


              />


              {/* Highlighted chart insight */}
              <div className="scatter-insight">
                Best Performance<br />
                High Focus +<br />
                Low Stress
              </div>

            </div>


            {/* X-axis labels */}
            <div className="scatter-x-labels">

              <span>0%</span>
              <span>20%</span>
              <span>40%</span>
              <span>60%</span>
              <span>80%</span>
              <span>100%</span>

            </div>


            <div className="scatter-x-title">
              Focus Level
            </div>

          </div>

        </article>


        {/* ----------------------------------------------------
            5.5.2 MOST PLAYED GAMES
        ----------------------------------------------------- */}

        <article className="analytics-panel most-played">

          <div className="analytics-panel-heading">

            <div className="analytics-heading-icon">
              🎮
            </div>

            <div>

              <h2>Most Played Games</h2>

              <p>Your favourite games</p>

            </div>

          </div>


          <div className="played-games-list">

            {playedGames.map((game, index) => (

              <div
                className="played-game-item"
                key={game.name}
              >

                {/* Ranking */}
                <span className="played-rank">
                  {index + 1}
                </span>


                {/* Game icon */}
                <span
                  className={`played-game-image ${game.image}`}
                >
                  {game.icon}
                </span>


                {/* Game information */}
                <div className="played-game-info">

                  <strong>{game.name}</strong>

                  <small>{game.plays}</small>

                </div>


                {/* Game score */}
                <span className="played-game-score">
                  {game.score}
                </span>

              </div>

            ))}

          </div>

        </article>


        {/* ----------------------------------------------------
            5.5.3 BEST PERFORMING GAME
        ----------------------------------------------------- */}

        <article className="analytics-panel best-game">

          <div className="best-game-heading">

            <div className="analytics-heading-icon">
              ♛
            </div>

            <h2>Best Performing Game</h2>

            <span>🏆 Top Pick</span>

          </div>


          <div className="best-game-main">

            {/* Best game's icon */}
            <div className="best-game-image">
              {bestGame.icon}
            </div>


            <div>

              <h3>{bestGame.name}</h3>

              <p>
                Your highest match score in the selected period.
              </p>

            </div>

          </div>


          {/* Best game statistics */}
          <div className="best-game-stats">

            <div>
              <strong>☆ {bestGame.score}</strong>
              <span>Match</span>
            </div>


            <div>
              <strong>
                🏆 {
                  performanceData[
                    performanceData.length - 1
                  ].toLocaleString('en-IN')
                }
              </strong>

              <span>Latest Score</span>
            </div>


            <div>
              <strong>
                ◷ {
                  selectedPeriod === '7 Days'
                    ? '5:00'
                    : selectedPeriod === '30 Days'
                      ? '6:20'
                      : '6:05'
                }
              </strong>

              <span>Avg Time</span>
            </div>

          </div>

        </article>

      </section>


      {/* ======================================================
          5.6 AI INSIGHTS SECTION
      ======================================================= */}

      <section className="analytics-insights">

        <div className="analytics-panel-heading">

          <div className="analytics-heading-icon">
            🧠
          </div>

          <div>

            <h2>AI Insights</h2>

            <p>
              Personalized insights for your growth
            </p>

          </div>


          <span className="ai-powered-label">
            ✦ Powered by Emotion AI
          </span>

        </div>


        <div className="insights-grid">


          {/* ----------------------------------------------------
              5.6.1 KEY INSIGHTS
          ----------------------------------------------------- */}

          <article className="insight-box">

            <h3>💡 Key Insights</h3>

            <p>
              ✓ Your focus is 18% higher during puzzle games.
            </p>

            <p>
              ✓ You perform best when stress levels are below 30%.
            </p>

            <p>
              ✓ Your engagement increases with fast-paced challenges.
            </p>

            <p>
              ✓ You show consistent improvement in reaction time.
            </p>


            {/* Additional insights appear when Read More is clicked */}
            {showMoreInsights && (

              <div className="extra-insights">

                <p>
                  ✓ Regular gaming sessions may help you maintain consistency.
                </p>

                <p>
                  ✓ Try balancing focus-based and relaxation games.
                </p>

              </div>

            )}


            {/* Toggle additional insights */}
            <button
              className="read-insights-btn"
              onClick={() => setShowMoreInsights(!showMoreInsights)}
            >
              {showMoreInsights
                ? 'Show Less ↑'
                : 'Read More ↓'}
            </button>

          </article>


          {/* ----------------------------------------------------
              5.6.2 GROWTH RECOMMENDATION
          ----------------------------------------------------- */}

          <article className="insight-box growth-box">

            <h3>↗ Growth Recommendation</h3>

            <p>
              Try playing more relaxation games to maintain your calm
              state and further improve focus and memory.
            </p>


            {/* Navigate to Game Arena */}
            <Link to="/game-arena">
              Explore Games →
            </Link>

          </article>

        </div>

      </section>


      {/* ======================================================
          5.7 BOTTOM CALL TO ACTION
      ======================================================= */}

      <section className="analytics-bottom-cta">

        <span className="cta-trophy">
          🏆
        </span>

        <div>

          <h2>
            Track Your Progress. Improve Your Game.
          </h2>

          <p>
            Let AI guide you to a smarter, calmer and more focused
            gaming experience.
          </p>

        </div>


        {/* Return to Game Arena */}
        <Link to="/game-arena">
          Back to Game Arena →
        </Link>

      </section>


      {/* ======================================================
          5.8 ANALYTICS DATA DISCLAIMER
      ======================================================= */}

      <p className="analytics-demo-note">
        Demo analytics · All periods use illustrative sample data,
        not actual gameplay or emotion measurements
      </p>

    </main>
  );
}


// ============================================================
// 6. EXPORT
// ============================================================

export default AnalyticsPage;
