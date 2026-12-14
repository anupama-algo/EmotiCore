
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';
import './MindfulEscape.css';

// =====================================================
// 1. GAME CONFIGURATION
// =====================================================

// Symbols used to generate falling leaves.
const leafSymbols = ['🍃', '🍂', '🍁', '🌿'];

// Key used to store Mindful Escape attempt history
// in the browser's localStorage.
const HISTORY_KEY = 'emoticoreMindfulAttempts';

// Total duration of one game session, in seconds.
const SESSION_DURATION = 30;

// =====================================================
// 2. LOCAL STORAGE HISTORY
// Reads previously completed game attempts.
// =====================================================

function readAttempts() {
  try {
    // Retrieve saved attempt history.
    // If no history exists, use an empty array.
    const saved = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    // Ensure that the saved data is an array.
    return Array.isArray(saved) ? saved : [];

  } catch {
    // Return an empty array if parsing fails.
    return [];
  }
}

// =====================================================
// 3. DATE FORMATTING HELPER
// Converts a saved date into a readable format.
// =====================================================

function formatDate(value) {

  const date = new Date(value);

  // Check whether the date is valid.
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  // Format the date and time using the Indian locale.
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// =====================================================
// 4. DURATION FORMATTING HELPER
// Converts seconds into minutes and seconds.
// Example: 90 seconds becomes 1m 30s.
// =====================================================

function formatDuration(seconds) {

  const mins = Math.floor(seconds / 60);

  return `${mins}m ${seconds % 60}s`;
}

// =====================================================
// 5. MINDFUL ESCAPE COMPONENT
// Main component responsible for the game,
// falling leaves, scoring and session history.
// =====================================================

function MindfulEscape() {

  // ---------------------------------------------------
  // 5.1 THEME
  // Retrieves the currently selected application theme.
  // ---------------------------------------------------

  const { theme } = useTheme();

  // =====================================================
  // 6. STATE MANAGEMENT
  // =====================================================

  // Stores all currently visible falling leaves.
  const [leaves, setLeaves] = useState([]);

  // Stores the player's current score.
  const [score, setScore] = useState(0);

  // Stores the remaining session time.
  const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);

  // Tracks whether the game is currently running.
  const [started, setStarted] = useState(false);

  // Tracks whether the game session has finished.
  const [finished, setFinished] = useState(false);

  // Loads previous attempts from localStorage.
  const [attempts, setAttempts] = useState(readAttempts);

  // Tracks whether the completed session has already
  // been saved, preventing duplicate save operations.
  const completionSaved = useRef(false);

  // =====================================================
  // 7. DERIVED VALUES
  // =====================================================

  // Calculate the highest score from saved attempts.
  const bestScore = attempts.reduce(
    (best, attempt) =>
      Math.max(best, Number(attempt.score) || 0),
    0
  );

  // =====================================================
  // 8. START GAME
  // Resets the game and begins a new session.
  // =====================================================

  const startGame = () => {

    // Allow the next completed session to be saved.
    completionSaved.current = false;

    // Reset score and timer.
    setScore(0);
    setTimeLeft(SESSION_DURATION);

    // Remove any previously generated leaves.
    setLeaves([]);

    // Reset the completion status.
    setFinished(false);

    // Mark the game as running.
    setStarted(true);
  };

  // =====================================================
  // 9. SAVE COMPLETED GAME SESSION
  // Runs when the game finishes.
  //
  // Saves the attempt in two places:
  // 1. localStorage for browser-side history.
  // 2. Supabase through gameService.
  // =====================================================

  useEffect(() => {

    // Do nothing if the game has not finished.
    // Also prevent the same session from being saved twice.
    if (!finished || completionSaved.current) {
      return;
    }

    // Mark this session as saved before starting
    // the storage operations.
    completionSaved.current = true;

    // Calculate the actual time spent playing.
    const completedDuration = SESSION_DURATION - timeLeft;

    // Create a record for the completed attempt.
    const newAttempt = {
      // Generate a unique ID using the current timestamp.
      id: `${Date.now()}`,

      // Store the final score.
      score,

      // Store the session duration.
      duration: completedDuration,

      // Store the completion date and time.
      date: new Date().toISOString(),
    };

    // ---------------------------------------------------
    // 9.1 SAVE ATTEMPT HISTORY TO LOCAL STORAGE
    // Keep only the latest 10 attempts.
    // ---------------------------------------------------

    setAttempts((previous) => {

      // Add the latest attempt at the beginning of history.
      const updated = [
        newAttempt,
        ...previous,
      ].slice(0, 10);

      try {
        // Convert the array into JSON before storing it.
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updated)
        );

      } catch (error) {
        console.error(
          'Could not save Mindful Escape history:',
          error
        );
      }

      return updated;
    });

    // ---------------------------------------------------
    // 9.2 SAVE COMPLETED SESSION TO SUPABASE
    // ---------------------------------------------------

    // Send the completed game information to gameService.
    saveGameSession({
      gameName: 'Mindful Escape',
      score,
      duration: completedDuration,
    })
      .then(({ error }) => {

        // Handle an error returned by the service.
        if (error) {

          console.error(
            'Mindful Escape save failed:',
            error.message
          );

        } else {

          console.log(
            'Mindful Escape session saved to Supabase!'
          );

        }

      })
      .catch((error) => {

        // Handle unexpected promise errors.
        console.error(
          'Mindful Escape session error:',
          error.message
        );

      });

  }, [finished, score, timeLeft]);

  // =====================================================
  // 10. GAME TIMER
  // Decreases the remaining time every second.
  // =====================================================

  useEffect(() => {

    // Timer should run only while the game is active.
    if (!started || finished) {
      return;
    }

    // Create a one-second interval.
    const timer = setInterval(() => {

      setTimeLeft((previous) => {

        // When one second remains, finish the game.
        if (previous <= 1) {

          setFinished(true);
          setStarted(false);

          return 0;
        }

        // Otherwise decrease the timer by one second.
        return previous - 1;
      });

    }, 1000);

    // Clear the interval when the effect is cleaned up.
    return () => clearInterval(timer);

  }, [started, finished]);

  // =====================================================
  // 11. FALLING LEAF GENERATION
  // Creates a new leaf at regular intervals.
  // =====================================================

  useEffect(() => {

    // Generate leaves only while the game is running.
    if (!started || finished) {
      return;
    }

    // Create a new leaf every 900 milliseconds.
    const spawner = setInterval(() => {

      const newLeaf = {

        // Generate a unique identifier for the leaf.
        id: Date.now() + Math.random(),

        // Select a random symbol from leafSymbols.
        symbol: leafSymbols[
          Math.floor(Math.random() * leafSymbols.length)
        ],

        // Random horizontal starting position.
        left: Math.random() * 85,

        // Every new leaf starts at the top.
        top: 0,
      };

      // Add the new leaf to the existing leaf array.
      setLeaves((previous) => [
        ...previous,
        newLeaf,
      ]);

    }, 900);

    // Stop generating leaves when the effect is cleaned up.
    return () => clearInterval(spawner);

  }, [started, finished]);

  // =====================================================
  // 12. FALLING LEAF MOVEMENT
  // Moves all active leaves downwards.
  // =====================================================

  useEffect(() => {

    // Move leaves only while the game is running.
    if (!started || finished) {
      return;
    }

    // Update leaf positions every 150 milliseconds.
    const falling = setInterval(() => {

      setLeaves((previous) =>

        previous

          // Increase the vertical position of every leaf.
          .map((leaf) => ({
            ...leaf,
            top: leaf.top + 4,
          }))

          // Remove leaves that have moved beyond the game area.
          .filter((leaf) => leaf.top < 100)

      );

    }, 150);

    // Stop the movement interval during cleanup.
    return () => clearInterval(falling);

  }, [started, finished]);

  // =====================================================
  // 13. CATCH LEAF AND UPDATE SCORE
  // Removes the clicked leaf and awards 10 points.
  // =====================================================

  const catchLeaf = (id) => {

    // Remove the caught leaf using its unique ID.
    setLeaves((previous) =>
      previous.filter((leaf) => leaf.id !== id)
    );

    // Increase the player's score by 10 points.
    setScore((previous) => previous + 10);
  };

  // =====================================================
  // 14. JSX - MINDFUL ESCAPE PAGE
  // Displays the intro, gameplay and result screens.
  // =====================================================

  return (
    <main className={`mindful-page theme-${theme}`}>

      {/* =================================================
          14.1 GAME HEADER
          Provides navigation back to the Game Arena.
      ================================================= */}

      <header className="mindful-header">

        <Link
          to="/game-arena"
          className="mindful-back"
        >
          ← Game Arena
        </Link>

        <span>
          EMOTICORE · MINDFUL ESCAPE
        </span>

      </header>

      {/* Main game container */}
      <section className="mindful-container">

        {/* =================================================
            14.2 GAME INTRO SCREEN
            Displayed before the player starts the game.
        ================================================= */}

        {!started && !finished ? (

          <div className="mindful-intro">

            <div className="mindful-icon">🍃</div>

            <p className="mindful-label">
              RELAXATION GAME
            </p>

            <h1>Catch the Leaves</h1>

            <p>
              Take a little break. Catch the falling leaves
              and enjoy a peaceful moment.
            </p>

            {/* Start a new game session */}
            <button onClick={startGame}>
              Start Playing →
            </button>

          </div>

        ) : finished ? (

          /* =================================================
              14.3 GAME RESULT SCREEN
              Displayed after the 30-second session ends.
          ================================================= */

          <div className="mindful-result">

            <div className="mindful-icon">🌸</div>

            <p className="mindful-label">
              SESSION COMPLETE
            </p>

            <h1>Beautifully Done!</h1>

            <p>
              You collected leaves and took a mindful break.
            </p>

            {/* Final score */}
            <h2>{score} Points</h2>

            {/* Session duration and personal best */}
            <div className="mindful-result-highlights">

              <div className="mindful-result-highlight">

                <span>Session Duration</span>

                <strong>
                  {formatDuration(SESSION_DURATION - timeLeft)}
                </strong>

              </div>

              <div className="mindful-result-highlight">

                <span>Personal Best</span>

                <strong>{bestScore} pts</strong>

              </div>

            </div>

            {/* -------------------------------------------------
                14.3.1 PREVIOUS ATTEMPTS
                Displays the latest 10 saved attempts.
            ------------------------------------------------- */}

            <section className="mindful-history">

              <div className="mindful-history-heading">

                <h2>Previous Attempts</h2>

                <span>{attempts.length} saved</span>

              </div>

              {/* Show an empty message when no history exists. */}
              {attempts.length === 0 ? (

                <p className="mindful-history-empty">
                  Your completed attempts will appear here.
                </p>

              ) : (

                // Display the saved attempt records.
                <div className="mindful-history-list">

                  {attempts.map((attempt, index) => (

                    <article
                      className="mindful-history-row"
                      key={attempt.id}
                    >

                      {/* Attempt label and completion date */}
                      <div className="mindful-history-info">

                        <strong>
                          {index === 0
                            ? 'Latest Attempt'
                            : `Attempt ${attempts.length - index}`}
                        </strong>

                        <span>
                          {formatDate(attempt.date)}
                        </span>

                      </div>

                      {/* Attempt score and duration */}
                      <div className="mindful-history-metrics">

                        <strong>
                          {attempt.score} pts
                        </strong>

                        <span>
                          {formatDuration(attempt.duration)}
                        </span>

                      </div>

                    </article>

                  ))}

                </div>

              )}

              {/* Explains where the demo history is stored. */}
              <p className="mindful-history-note">
                Demo history is saved in this browser only.
              </p>

            </section>

            {/* Restart the game */}
            <button onClick={startGame}>
              Play Again ↻
            </button>

          </div>

        ) : (

          /* =================================================
              14.4 ACTIVE GAMEPLAY SCREEN
              Displays the score, timer and falling leaves.
          ================================================= */

          <div className="mindful-game-layout">

            {/* Main gameplay area */}
            <div className="mindful-game-main">

              {/* -------------------------------------------
                  14.4.1 SCORE AND TIMER
                  Displays current score and remaining time.
              ------------------------------------------- */}

              <div className="mindful-scorebar">

                <span>
                  Score: {score}
                </span>

                <span>
                  Time: {timeLeft}s
                </span>

              </div>

              {/* -------------------------------------------
                  14.4.2 GAME INSTRUCTIONS
              ------------------------------------------- */}

              <div className="mindful-instruction">

                <h2>
                  Catch the falling leaves 🍃
                </h2>

                <p>
                  Tap a leaf to collect 10 points.
                </p>

              </div>

              {/* -------------------------------------------
                  14.4.3 GAME AREA
                  Dynamically renders all currently active leaves.
              ------------------------------------------- */}

              <div className="mindful-game-area">

                {leaves.map((leaf) => (

                  <button
                    key={leaf.id}

                    // Set the horizontal and vertical positions
                    // of each falling leaf using inline styles.
                    className="falling-leaf"
                    style={{
                      left: `${leaf.left}%`,
                      top: `${leaf.top}%`,
                    }}

                    // Catch the leaf when it is clicked.
                    onClick={() => catchLeaf(leaf.id)}

                    // Accessibility label for the leaf button.
                    aria-label={`Catch ${leaf.symbol}`}
                  >
                    {leaf.symbol}
                  </button>

                ))}

              </div>

            </div>

            {/* Sidebar containing the EmotionMonitor component */}
            <aside className="mindful-game-sidebar">
              <EmotionMonitor />
            </aside>

          </div>

        )}

      </section>

    </main>
  );
}

// =====================================================
// 15. EXPORT
// Makes MindfulEscape available for routing in App.jsx.
// =====================================================

export default MindfulEscape;
