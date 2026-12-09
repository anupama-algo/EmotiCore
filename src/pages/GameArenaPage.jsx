import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './GameArenaPage.css';

const categories = [
  'All Games',
  'Focus',
  'Relaxation',
  'Energy',
  'Social',
];

const difficulties = [
  'All Difficulties',
  'Easy',
  'Medium',
  'Hard',
];

// Temporary frontend data. Later, this can be replaced with API data.
const games = [
  {
    id: 1,
    title: 'Focus Flow',
    category: 'Focus',
    icon: '🎯',
    description: 'Challenge your attention and improve your concentration through interactive tasks.',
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
    description: 'Slow down, relax your mind and enjoy a peaceful interactive experience.',
    mood: 'Stressed',
    difficulty: 'Easy',
    duration: '5 min',
    isAvailable: true,
  },
  {
    id: 3,
    title: 'Neon Rush',
    category: 'Energy',
    icon: '⚡',
    description: 'Boost your energy with fast-paced challenges and exciting reactions.',
    mood: 'Low Energy',
    difficulty: 'Medium',
    duration: '8 min',
    isAvailable: false,
  },
  {
    id: 4,
    title: 'Memory Matrix',
    category: 'Focus',
    icon: '🧩',
    description: 'Test your memory and sharpen your cognitive skills with pattern challenges.',
    mood: 'Neutral',
    difficulty: 'Medium',
    duration: '7 min',
    isAvailable: false,
  },
  {
    id: 5,
    title: 'Color Harmony',
    category: 'Relaxation',
    icon: '🎨',
    description: 'Explore colors and patterns in a calming and creative environment.',
    mood: 'Anxious',
    difficulty: 'Easy',
    duration: '6 min',
    isAvailable: false,
  },
  {
    id: 6,
    title: 'Quick Reflex',
    category: 'Energy',
    icon: '🚀',
    description: 'Challenge your reaction speed with quick and engaging mini tasks.',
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
    description: 'Enjoy interactive challenges designed to encourage social engagement.',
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
    description: 'Recognize patterns, solve puzzles and challenge your logical thinking.',
    mood: 'Focused',
    difficulty: 'Hard',
    duration: '8 min',
    isAvailable: false,
  },
];

function GameArenaPage() {
  const { theme, toggleTheme } = useTheme();
  const [activeCategory, setActiveCategory] = useState('All Games');
  const [activeDifficulty, setActiveDifficulty] = useState('All Difficulties');

  // Apply both filters together.
  const filteredGames = games.filter((game) => {
    const categoryMatch =
      activeCategory === 'All Games' || game.category === activeCategory;

    const difficultyMatch =
      activeDifficulty === 'All Difficulties' ||
      game.difficulty === activeDifficulty;

    return categoryMatch && difficultyMatch;
  });

  // Dynamic statistics calculated from the game data.
  const totalGames = games.length;
  const availableGames = games.filter((game) => game.isAvailable).length;
  const totalCategories = new Set(games.map((game) => game.category)).size;

  return (
    <div className={`game-arena-page theme-${theme}`}>
      {/* Navbar */}
      <header className="arena-navbar">
        <Link to="/" className="arena-brand">
          <span className="arena-brand-icon">♡</span>
          <span className="arena-brand-text">
            <strong>EmotiCore</strong>
            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>
          </span>
        </Link>

        <nav className="arena-nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/calibration">Emotion Engine</Link>
          <Link to="/game-arena" className="active">Game Arena</Link>
          <Link to="/analytics">Analytics</Link>
        </nav>

        <div className="arena-nav-actions">
          <Link
            to="/settings"
            className="arena-settings-button"
            title="Settings"
            aria-label="Settings"
          >
            ⚙
          </Link>

          <button
            className="arena-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            type="button"
          >
            <span className={theme === 'light' ? 'selected' : ''}>☀️</span>
            <span className={theme === 'dark' ? 'selected' : ''}>🌙</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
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

        <div className="arena-hero-stats">
          <div>
            <strong>{String(availableGames).padStart(2, '0')}</strong>
            <span>Available Games</span>
          </div>
          <div>
            <strong>{String(totalCategories).padStart(2, '0')}</strong>
            <span>Game Categories</span>
          </div>
          <div>
            <strong>{String(totalGames).padStart(2, '0')}</strong>
            <span>Total Games</span>
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="arena-games-section">
        <div className="arena-section-heading">
          <div>
            <span className="section-label">EXPLORE THE ARENA</span>
            <h2>Choose your experience</h2>
            <p>Find a game that matches your vibe.</p>
          </div>

          <span className="games-count">
            {filteredGames.length} GAMES
          </span>
        </div>

        {/* Category Filters */}
        <div className="arena-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category ? 'category active' : 'category'
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Difficulty Filters */}
        <div className="arena-difficulties">
          <span>Difficulty:</span>
          {difficulties.map((difficulty) => (
            <button
              key={difficulty}
              type="button"
              className={
                activeDifficulty === difficulty
                  ? 'difficulty active'
                  : 'difficulty'
              }
              onClick={() => setActiveDifficulty(difficulty)}
            >
              {difficulty}
            </button>
          ))}
        </div>

        {/* Game Cards */}
        <div className="arena-games-grid">
          {filteredGames.length > 0 ? (
            filteredGames.map((game) => (
              <article className="arena-game-card" key={game.id}>
                <div className="game-card-top">
                  <div className="game-icon">{game.icon}</div>

                  <div className="game-card-tags">
                    <span className="game-category">{game.category}</span>
                    <span
                      className={`game-availability ${
                        game.isAvailable ? 'available' : 'unavailable'
                      }`}
                    >
                      {game.isAvailable ? '● Available' : '● Coming Soon'}
                    </span>
                  </div>
                </div>

                <h3>{game.title}</h3>

                <p className="game-description">{game.description}</p>

                <div className="game-mood">
                  <span>Suggested mood</span>
                  <strong>{game.mood}</strong>
                </div>

                <div className="game-card-footer">
                  <span>{game.difficulty}</span>
                  <span>◷ {game.duration}</span>
                </div>

                {game.isAvailable && game.id === 1 ? (
                  <Link to="/focus-flow" className="game-play-button">
                    Play Now
                    <span>↗</span>
                  </Link>
                ) : game.isAvailable && game.id === 2 ? (
                  <Link to="/mindful-escape" className="game-play-button">
                    Play Now
                    <span>↗</span>
                  </Link>
                ) : (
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
            <p className="arena-no-games">
              No games match the selected filters. Try another combination.
            </p>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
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

export default GameArenaPage;
