
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './GameArenaPage.css';

// =====================================================
// 1. GAME CATEGORY OPTIONS
// Used to filter games according to their category.
// =====================================================

const categories = [
  'All Games',
  'Focus',
  'Relaxation',
  'Energy',
  'Social',
];

// =====================================================
// 2. GAME DIFFICULTY OPTIONS
// Used to filter games according to difficulty level.
// =====================================================

const difficulties = [
  'All Difficulties',
  'Easy',
  'Medium',
  'Hard',
];

// =====================================================
// 3. GAME DATA
// Temporary frontend data.
// Each object represents one game in the Game Arena.
//
// Later, this array can be replaced with API/database data.
// =====================================================

const games = [
  {
    id: 1,
    title: 'Focus Flow',
    category: 'Focus',
    icon: '🎯',
    description:
      'Challenge your attention and improve your concentration through interactive tasks.',
    mood: 'Distracted',
    difficulty: 'Easy',
    duration: '5 min',
    isAvailable: true,
  },
  {
    id: 2,
    title: 'Mindful Escape',
    category: 'Relaxation',
    icon: '🌿',
    description:
      'Slow down, relax your mind and enjoy a peaceful interactive experience.',
    mood: 'Stressed',
    difficulty: 'Easy',
    duration: '5 min',
    isAvailable: true,
  },
  {
    id: 5,
    title: 'Color Harmony',
    category: 'Relaxation',
    icon: '🎨',
    description:
      'Explore colors and patterns in a calming and creative environment.',
    mood: 'Anxious',
    difficulty: 'Easy',
    duration: '6 min',
    isAvailable: true,
  },
  {
    id: 4,
    title: 'Memory Matrix',
    category: 'Focus',
    icon: '🧩',
    description:
      'Test your memory and sharpen your cognitive skills with pattern challenges.',
    mood: 'Neutral',
    difficulty: 'Medium',
    duration: '7 min',
    isAvailable: true,
  },
  {
    id: 3,
    title: 'Neon Rush',
    category: 'Energy',
    icon: '⚡',
    description:
      'Boost your energy with fast-paced challenges and exciting reactions.',
    mood: 'Low Energy',
    difficulty: 'Medium',
    duration: '8 min',
    isAvailable: false,
  },
  {
    id: 6,
    title: 'Quick Reflex',
    category: 'Energy',
    icon: '🚀',
    description:
      'Challenge your reaction speed with quick and engaging mini tasks.',
    mood: 'Bored',
    difficulty: 'Hard',
    duration: '5 min',
    isAvailable: false,
  },
  {
    id: 7,
    title: 'Social Quest',
    category: 'Social',
    icon: '🤝',
    description:
      'Enjoy interactive challenges designed to encourage social engagement.',
    mood: 'Lonely',
    difficulty: 'Easy',
    duration: '10 min',
    isAvailable: false,
  },
  {
    id: 8,
    title: 'Pattern Quest',
    category: 'Focus',
    icon: '🔮',
    description:
      'Recognize patterns, solve puzzles and challenge your logical thinking.',
    mood: 'Focused',
    difficulty: 'Hard',
    duration: '8 min',
    isAvailable: false,
  },
];

// =====================================================
// 4. GAME ARENA COMPONENT
// Main component responsible for displaying the games,
// filters, statistics and navigation.
// =====================================================

function GameArenaPage() {

  // ---------------------------------------------------
  // 4.1 THEME CONTEXT
  // Retrieves the current theme and theme toggle function.
  // ---------------------------------------------------

  const { theme, toggleTheme } = useTheme();

  // ---------------------------------------------------
  // 4.2 FILTER STATES
  // ---------------------------------------------------

  // Stores the currently selected game category.
  // Initially, all categories are selected.
  const [activeCategory, setActiveCategory] = useState('All Games');

  // Stores the currently selected difficulty.
  // Initially, all difficulty levels are selected.
  const [activeDifficulty, setActiveDifficulty] = useState(
    'All Difficulties'
  );

  // =====================================================
  // 5. GAME FILTERING LOGIC
  // Applies category and difficulty filters together.
  // =====================================================

  const filteredGames = games.filter((game) => {

    // Check whether the game matches the selected category.
    // If All Games is selected, every category is accepted.
    const categoryMatch =
      activeCategory === 'All Games' ||
      game.category === activeCategory;

    // Check whether the game matches the selected difficulty.
    // If All Difficulties is selected, every difficulty is accepted.
    const difficultyMatch =
      activeDifficulty === 'All Difficulties' ||
      game.difficulty === activeDifficulty;

    // A game is displayed only when both conditions are true.
    return categoryMatch && difficultyMatch;
  });

  // =====================================================
  // 6. DYNAMIC GAME STATISTICS
  // Calculate statistics directly from the games array.
  // =====================================================

  // Total number of games in the array.
  const totalGames = games.length;

  // Count only games whose isAvailable property is true.
  const availableGames = games.filter(
    (game) => game.isAvailable
  ).length;

  // Set removes duplicate categories.
  // Its size gives the number of unique categories.
  const totalCategories = new Set(
    games.map((game) => game.category)
  ).size;

  // =====================================================
  // 7. JSX - GAME ARENA PAGE
  // =====================================================

  return (
    <div className={`game-arena-page theme-${theme}`}>

      {/* =================================================
          7.1 NAVBAR
          Contains branding, page navigation and theme controls.
      ================================================= */}

      <header className="arena-navbar">

        {/* Brand logo and application name */}
        <Link to="/" className="arena-brand">

          <span className="arena-brand-icon">♡</span>

          <span className="arena-brand-text">
            <strong>EmotiCore</strong>

            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>
          </span>

        </Link>

        {/* Main navigation links */}
        <nav className="arena-nav-links">

          <Link to="/">Home</Link>

          <Link to="/dashboard">Dashboard</Link>

          <Link to="/calibration">Emotion Engine</Link>

          {/* Highlight the current Game Arena page */}
          <Link to="/game-arena" className="active">
            Game Arena
          </Link>

          <Link to="/analytics">Analytics</Link>

        </nav>

        {/* Settings and theme controls */}
        <div className="arena-nav-actions">

          {/* Settings page navigation */}
          <Link
            to="/settings"
            className="arena-settings-button"
            title="Settings"
            aria-label="Settings"
          >
            ⚙
          </Link>

          {/* Theme toggle button */}
          <button
            className="arena-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            type="button"
          >

            {/* Highlight the currently active theme */}
            <span className={theme === 'light' ? 'selected' : ''}>
              ☀️
            </span>

            <span className={theme === 'dark' ? 'selected' : ''}>
              🌙
            </span>

          </button>

        </div>
      </header>

      {/* =================================================
          7.2 HERO SECTION
          Introduces the Game Arena and displays statistics.
      ================================================= */}

      <section className="arena-hero">

        <span className="arena-eyebrow">
          ✦ YOUR EMOTION-POWERED PLAYGROUND
        </span>

        <h1>
          Play with your <span>emotions.</span>
          <br />
          Grow through every game.
        </h1>

        <p>
          Discover interactive experiences designed around your mood,
          emotions and mental well-being.
        </p>

        {/* Game Arena statistics */}
        <div className="arena-hero-stats">

          {/* Available games count */}
          <div>
            <strong>
              {String(availableGames).padStart(2, '0')}
            </strong>

            <span>Available Games</span>
          </div>

          {/* Unique game categories count */}
          <div>
            <strong>
              {String(totalCategories).padStart(2, '0')}
            </strong>

            <span>Game Categories</span>
          </div>

          {/* Total games count */}
          <div>
            <strong>
              {String(totalGames).padStart(2, '0')}
            </strong>

            <span>Total Games</span>
          </div>

        </div>
      </section>

      {/* =================================================
          7.3 GAMES SECTION
          Contains filters and dynamically rendered game cards.
      ================================================= */}

      <section className="arena-games-section">

        {/* Section heading and filtered game count */}
        <div className="arena-section-heading">

          <div>
            <span className="section-label">
              EXPLORE THE ARENA
            </span>

            <h2>Choose your experience</h2>

            <p>Find a game that matches your vibe.</p>
          </div>

          {/* Number of games matching the current filters */}
          <span className="games-count">
            {filteredGames.length} GAMES
          </span>

        </div>

        {/* =================================================
            7.4 CATEGORY FILTERS
            Clicking a category updates activeCategory.
        ================================================= */}

        <div className="arena-categories">

          {categories.map((category) => (

            <button
              key={category}
              type="button"

              // Apply active styling to the selected category.
              className={
                activeCategory === category
                  ? 'category active'
                  : 'category'
              }

              // Update the selected category.
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>

          ))}

        </div>

        {/* =================================================
            7.5 DIFFICULTY FILTERS
            Clicking a difficulty updates activeDifficulty.
        ================================================= */}

        <div className="arena-difficulties">

          <span>Difficulty:</span>

          {difficulties.map((difficulty) => (

            <button
              key={difficulty}
              type="button"

              // Highlight the currently selected difficulty.
              className={
                activeDifficulty === difficulty
                  ? 'difficulty active'
                  : 'difficulty'
              }

              // Update the selected difficulty.
              onClick={() => setActiveDifficulty(difficulty)}
            >
              {difficulty}
            </button>

          ))}

        </div>

        {/* =================================================
            7.6 GAME CARDS
            Displays the games matching both selected filters.
        ================================================= */}

        <div className="arena-games-grid">

          {/* Check whether any games match the filters. */}
          {filteredGames.length > 0 ? (

            // Render a card for each matching game.
            filteredGames.map((game) => (

              <article
                className="arena-game-card"
                key={game.id}
              >

                {/* -----------------------------------------
                    7.6.1 GAME CARD HEADER
                    Displays game icon, category and availability.
                ----------------------------------------- */}

                <div className="game-card-top">

                  <div className="game-icon">
                    {game.icon}
                  </div>

                  <div className="game-card-tags">

                    {/* Game category */}
                    <span className="game-category">
                      {game.category}
                    </span>

                    {/* Game availability status */}
                    <span
                      className={`game-availability ${
                        game.isAvailable
                          ? 'available'
                          : 'unavailable'
                      }`}
                    >
                      {game.isAvailable
                        ? '● Available'
                        : '● Coming Soon'}
                    </span>

                  </div>
                </div>

                {/* -----------------------------------------
                    7.6.2 GAME INFORMATION
                    Displays title, description and suggested mood.
                ----------------------------------------- */}

                <h3>{game.title}</h3>

                <p className="game-description">
                  {game.description}
                </p>

                <div className="game-mood">

                  <span>Suggested mood</span>

                  <strong>{game.mood}</strong>

                </div>

                {/* -----------------------------------------
                    7.6.3 GAME DETAILS
                    Displays difficulty and estimated duration.
                ----------------------------------------- */}

                <div className="game-card-footer">

                  <span>{game.difficulty}</span>

                  <span>◷ {game.duration}</span>

                </div>

                {/* -----------------------------------------
                    7.6.4 PLAY BUTTON
                    Available games navigate to their respective
                    game pages. Unavailable games are disabled.
                ----------------------------------------- */}

                {game.isAvailable && game.id === 1 ? (

                  // Focus Flow
                  <Link
                    to="/focus-flow"
                    className="game-play-button"
                  >
                    Play Now
                    <span>↗</span>
                  </Link>

                ) : game.isAvailable && game.id === 2 ? (

                  // Mindful Escape
                  <Link
                    to="/mindful-escape"
                    className="game-play-button"
                  >
                    Play Now
                    <span>↗</span>
                  </Link>

                ) : game.isAvailable && game.id === 5 ? (

                  // Color Harmony
                  <Link
                    to="/color-harmony"
                    className="game-play-button"
                  >
                    Play Now
                    <span>↗</span>
                  </Link>

                ) : game.isAvailable && game.id === 4 ? (

                  // Memory Matrix
                  <Link
                    to="/memory-matrix"
                    className="game-play-button"
                  >
                    Play Now
                    <span>↗</span>
                  </Link>

                ) : (

                  // Disabled button for unavailable games.
                  <button
                    className="game-play-button"
                    type="button"
                    disabled
                  >
                    Coming Soon
                    <span>↗</span>
                  </button>

                )}

              </article>

            ))

          ) : (

            // Display this message when no game matches
            // the selected category and difficulty.
            <p className="arena-no-games">
              No games match the selected filters. Try another combination.
            </p>

          )}

        </div>
      </section>

      {/* =================================================
          7.7 BOTTOM CALL-TO-ACTION
          Closing message displayed at the bottom of the page.
      ================================================= */}

      <section className="arena-bottom-cta">

        <span>✦</span>

        <h2>Your mood. Your game. Your journey.</h2>

        <p>
          Every emotion has a story. Discover yours through play.
        </p>

      </section>

    </div>
  );
}

// =====================================================
// 8. EXPORT
// Makes GameArenaPage available for routing in App.jsx.
// =====================================================

export default GameArenaPage;
