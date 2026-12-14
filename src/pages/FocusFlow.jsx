
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';
import './FocusFlow.css';

// =====================================================
// 1. GAME CONFIGURATION
// Defines the five rounds and their target symbols.
// Each round asks the player to find a different symbol.
// =====================================================

const rounds = [
  { target: '⭐', name: 'stars' },
  { target: '🔵', name: 'blue circles' },
  { target: '🔺', name: 'triangles' },
  { target: '🟣', name: 'purple circles' },
  { target: '⚡', name: 'lightning bolts' },
];

// Symbols that appear on the board as incorrect options.
const distractors = ['🌙', '❤️', '🍀', '☀️', '🎈', '💎'];

// Key used to store Focus Flow attempt history in localStorage.
const HISTORY_KEY = 'emoticoreFocusFlowAttempts';

// =====================================================
// 2. LOCAL STORAGE HISTORY
// Reads previously completed game attempts.
// =====================================================

const readAttempts = () => {
  try {
    // Retrieve saved attempts from localStorage.
    // If nothing exists, use an empty array.
    const saved = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    // Ensure the stored value is actually an array.
    return Array.isArray(saved) ? saved : [];

  } catch {
    // Return an empty array if stored data is invalid
    // or cannot be parsed.
    return [];
  }
};

// =====================================================
// 3. GAME BOARD GENERATION
// Creates 16 tiles containing:
// - 5 target symbols
// - 11 randomly selected distractor symbols
//
// The tiles are shuffled before being returned.
// =====================================================

const createBoard = (target) => {

  // Create the initial tile collection.
  const tiles = [
    ...Array(5).fill(target),

    ...Array(11)
      .fill(null)
      .map(
        () => distractors[
          Math.floor(Math.random() * distractors.length)
        ]
      ),
  ];

  // ---------------------------------------------------
  // 3.1 SHUFFLE THE TILES
  // Fisher-Yates shuffle algorithm.
  // ---------------------------------------------------

  for (let i = tiles.length - 1; i > 0; i -= 1) {

    // Select a random index between 0 and the current index.
    const j = Math.floor(Math.random() * (i + 1));

    // Swap the values at positions i and j.
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // ---------------------------------------------------
  // 3.2 CONVERT SYMBOLS INTO TILE OBJECTS
  // Every tile receives an ID, symbol and target status.
  // ---------------------------------------------------

  return tiles.map((symbol, index) => ({
    id: index,
    symbol,
    isTarget: symbol === target,
  }));
};

// =====================================================
// 4. FOCUS FLOW COMPONENT
// Main component responsible for game execution,
// scoring, timer, history and results.
// =====================================================

function FocusFlow() {

  // ---------------------------------------------------
  // 4.1 THEME
  // Retrieves the current application theme.
  // ---------------------------------------------------

  const { theme } = useTheme();

  // =====================================================
  // 5. GAME STATE MANAGEMENT
  // =====================================================

  // Tracks whether the game has started.
  const [gameStarted, setGameStarted] = useState(false);

  // Stores the current round index (0 to 4).
  const [currentRound, setCurrentRound] = useState(0);

  // Stores the tiles displayed in the current round.
  const [board, setBoard] = useState([]);

  // Stores the IDs of tiles already selected by the player.
  const [selectedTiles, setSelectedTiles] = useState([]);

  // Tracks the total number of correctly selected tiles.
  const [correct, setCorrect] = useState(0);

  // Tracks the total number of incorrectly selected tiles.
  const [mistakes, setMistakes] = useState(0);

  // Countdown timer for each round, starting at 30 seconds.
  const [timeLeft, setTimeLeft] = useState(30);

  // Tracks whether the current round has finished.
  const [roundComplete, setRoundComplete] = useState(false);

  // Tracks whether all five rounds have been completed.
  const [gameComplete, setGameComplete] = useState(false);

  // Controls whether the game timer and board are paused.
  const [isPaused, setIsPaused] = useState(false);

  // Controls visibility of the End Session confirmation modal.
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);

  // Stores the accumulated time spent across completed rounds.
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);

  // Loads previously saved attempts when the component initializes.
  const [attempts, setAttempts] = useState(readAttempts);

  // Stores the result of the most recently completed attempt.
  const [currentAttempt, setCurrentAttempt] = useState(null);

  // =====================================================
  // 6. DERIVED GAME VALUES
  // Values calculated from the current state.
  // =====================================================

  // Get the target symbol and name for the current round.
  const target = rounds[currentRound];

  // Calculate score:
  // +10 points for every correct selection.
  // -2 points for every mistake.
  // Score cannot go below zero.
  const score = Math.max(0, correct * 10 - mistakes * 2);

  // Calculate accuracy as a percentage.
  // If there are no selections, accuracy is zero.
  const accuracy = correct + mistakes === 0
    ? 0
    : Math.round((correct / (correct + mistakes)) * 100);

  // Find the highest score among all saved attempts.
  const bestScore = attempts.reduce(
    (best, attempt) => Math.max(best, attempt.score || 0),
    0
  );

  // =====================================================
  // 7. ROUND AND GAME INITIALIZATION
  // =====================================================

  // -----------------------------------------------------
  // 7.1 START A ROUND
  // Resets round-specific values and generates a new board.
  // -----------------------------------------------------

  const startRound = (roundIndex) => {

    // Update the current round.
    setCurrentRound(roundIndex);

    // Generate a shuffled board using the round's target.
    setBoard(createBoard(rounds[roundIndex].target));

    // Clear previously selected tiles.
    setSelectedTiles([]);

    // Reset the round timer.
    setTimeLeft(30);

    // Mark the new round as incomplete.
    setRoundComplete(false);

    // Ensure the game is not paused.
    setIsPaused(false);
  };

  // -----------------------------------------------------
  // 7.2 START THE GAME
  // Resets overall game values and begins round one.
  // -----------------------------------------------------

  const startGame = () => {

    // Reset total correct and incorrect selections.
    setCorrect(0);
    setMistakes(0);

    // Reset accumulated game duration.
    setTotalTimeSpent(0);

    // Clear the previous attempt result.
    setCurrentAttempt(null);

    // Reset completion and confirmation states.
    setGameComplete(false);
    setShowEndConfirmation(false);

    // Mark the game as started.
    setGameStarted(true);

    // Begin the first round.
    startRound(0);
  };

  // =====================================================
  // 8. GAME TIMER
  // Decreases the timer by one second while the game runs.
  // =====================================================

  useEffect(() => {

    // Do not run the timer when:
    // - Game has not started.
    // - Game is paused.
    // - Current round is complete.
    // - Entire game is complete.
    // - Timer has reached zero.
    if (
      !gameStarted ||
      isPaused ||
      roundComplete ||
      gameComplete ||
      timeLeft <= 0
    ) {
      return undefined;
    }

    // Decrease the timer after one second.
    const timer = setTimeout(
      () => setTimeLeft((previous) => previous - 1),
      1000
    );

    // Clear the previous timer before the effect runs again.
    return () => clearTimeout(timer);

  }, [
    gameStarted,
    isPaused,
    roundComplete,
    gameComplete,
    timeLeft,
  ]);

  // -----------------------------------------------------
  // 8.1 DETECT TIMER EXPIRY
  // Marks the round complete when time reaches zero.
  // -----------------------------------------------------

  useEffect(() => {

    if (
      timeLeft === 0 &&
      gameStarted &&
      !roundComplete &&
      !isPaused
    ) {
      setRoundComplete(true);
    }

  }, [timeLeft, gameStarted, roundComplete, isPaused]);

  // =====================================================
  // 9. TILE SELECTION AND SCORING
  // Handles correct and incorrect tile selections.
  // =====================================================

  const handleTileClick = (tile) => {

    // Ignore clicks when:
    // - Game is paused.
    // - Tile has already been selected.
    // - Current round is complete.
    // - Entire game is complete.
    if (
      isPaused ||
      selectedTiles.includes(tile.id) ||
      roundComplete ||
      gameComplete
    ) {
      return;
    }

    // Add the selected tile ID to the selected tile list.
    setSelectedTiles((previous) => [...previous, tile.id]);

    // Check whether the selected tile is a target.
    if (tile.isTarget) {

      // Increase the correct selection count.
      setCorrect((previous) => previous + 1);

      // Count how many target tiles have been selected,
      // including the tile clicked in the current interaction.
      const foundTargets = board.filter(
        (item) =>
          item.isTarget &&
          (
            selectedTiles.includes(item.id) ||
            item.id === tile.id
          )
      ).length;

      // Complete the round when all five targets are found.
      if (foundTargets === 5) {
        setRoundComplete(true);
      }

    } else {

      // Increase the mistake count for an incorrect tile.
      setMistakes((previous) => previous + 1);

    }
  };

  // =====================================================
  // 10. ROUND PROGRESSION AND GAME COMPLETION
  // Moves to the next round or saves the final result.
  // =====================================================

  const nextRound = () => {

    // Calculate the duration of the completed round.
    // Add it to the time accumulated in previous rounds.
    const completedDuration =
      totalTimeSpent + (30 - timeLeft);

    setTotalTimeSpent(completedDuration);

    // Check whether the final round has been completed.
    if (currentRound === rounds.length - 1) {

      // Calculate the final score.
      const finalScore = Math.max(
        0,
        correct * 10 - mistakes * 2
      );

      // Calculate final accuracy.
      const finalAccuracy = correct + mistakes === 0
        ? 0
        : Math.round(
            (correct / (correct + mistakes)) * 100
          );

      // -------------------------------------------------
      // 10.1 CREATE FINAL ATTEMPT RECORD
      // -------------------------------------------------

      const attempt = {
        // Generate a unique ID using the current timestamp.
        id: `${Date.now()}`,

        game: 'Focus Flow',

        // Store the completion date and time in ISO format.
        date: new Date().toISOString(),

        score: finalScore,
        correct,
        mistakes,
        accuracy: finalAccuracy,
        duration: completedDuration,
      };

      // Add the latest attempt at the beginning of history.
      // Keep only the latest 20 attempts.
      const updatedAttempts = [
        attempt,
        ...attempts,
      ].slice(0, 20);

      // -------------------------------------------------
      // 10.2 SAVE ATTEMPTS TO LOCAL STORAGE
      // -------------------------------------------------

      try {
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updatedAttempts)
        );

      } catch (error) {
        console.error(
          'Unable to save Focus Flow attempt:',
          error
        );
      }

      // Update the attempts state.
      setAttempts(updatedAttempts);

      // -------------------------------------------------
      // 10.3 DISPLAY FINAL RESULTS
      // -------------------------------------------------

      setCurrentAttempt(attempt);
      setGameComplete(true);
      setIsPaused(false);
      setRoundComplete(false);

      // -------------------------------------------------
      // 10.4 SAVE COMPLETED SESSION TO SUPABASE
      // -------------------------------------------------

      // Send the completed game session to gameService.
      saveGameSession({
        gameName: 'Focus Flow',
        score: finalScore,
        duration: completedDuration,
      })
        .then(({ error }) => {

          // Handle errors returned by the service.
          if (error) {
            console.error(
              'Failed to save game session:',
              error.message
            );

          } else {
            console.log(
              'FocusFlow session saved to Supabase!'
            );
          }

        })
        .catch((error) => {

          // Handle unexpected promise errors.
          console.error(
            'Game session error:',
            error.message
          );

        });

      // Stop further round progression.
      return;
    }

    // If this was not the final round,
    // start the next round.
    startRound(currentRound + 1);
  };

  // =====================================================
  // 11. END GAME SESSION
  // Resets the game state when the user confirms exit.
  // =====================================================

  const endSession = () => {

    // Stop the game and close the results screen.
    setGameStarted(false);
    setGameComplete(false);

    // Reset pause and confirmation states.
    setIsPaused(false);
    setShowEndConfirmation(false);
    setRoundComplete(false);

    // Clear the board and selected tiles.
    setBoard([]);
    setSelectedTiles([]);

    // Reset round and timer.
    setCurrentRound(0);
    setTimeLeft(30);

    // Reset accumulated duration and current result.
    setTotalTimeSpent(0);
    setCurrentAttempt(null);
  };

  // =====================================================
  // 12. FORMATTING HELPER FUNCTIONS
  // Convert duration and dates into readable formats.
  // =====================================================

  // Convert seconds into minutes and seconds.
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${String(remainingSeconds).padStart(2, '0')}s`;
  };

  // Convert an ISO date string into a readable date and time.
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

  // =====================================================
  // 13. JSX - FOCUS FLOW PAGE
  // Displays the intro, gameplay, results and exit modal.
  // =====================================================

  return (
    <main className={`focus-flow-page theme-${theme}`}>

      {/* =================================================
          13.1 GAME HEADER
          Provides navigation back to the Game Arena.
      ================================================= */}

      <header className="focus-flow-header">

        <Link to="/game-arena" className="focus-back-link">
          ← Game Arena
        </Link>

        <span className="focus-game-label">
          EMOTICORE · FOCUS FLOW
        </span>

      </header>

      {/* Main game container */}
      <section className="focus-game-container">

        {/* =================================================
            13.2 GAME INTRO SCREEN
            Displayed before the game starts.
        ================================================= */}

        {!gameStarted ? (

          <div className="focus-intro">

            <div className="focus-game-icon">🎯</div>

            <p className="focus-eyebrow">
              ATTENTION TRAINING
            </p>

            <h1>Focus Flow</h1>

            <p>
              Test your concentration by finding matching symbols.
              Stay alert as the target changes in every round.
            </p>

            {/* Game rules */}
            <div className="focus-rules">
              <span>5 Rounds</span>
              <span>30 Seconds Each</span>
              <span>16 Tiles Per Round</span>
            </div>

            {/* Scoring instructions */}
            <div className="focus-scoring-note">
              Scoring: +10 correct · −2 mistake · Minimum score 0
            </div>

            {/* Start the game */}
            <button
              className="focus-primary-button"
              onClick={startGame}
            >
              Start Game →
            </button>

          </div>

        ) : gameComplete ? (

          /* =================================================
              13.3 GAME RESULT SCREEN
              Displayed after all five rounds are completed.
          ================================================= */

          <div className="focus-result">

            <div className="focus-game-icon">🏆</div>

            <p className="focus-eyebrow">
              GAME COMPLETED
            </p>

            <h1>Well Done!</h1>

            <p>
              You completed all five rounds of Focus Flow.
            </p>

            {/* Final score */}
            <div className="focus-score-highlight">

              <span>FINAL SCORE</span>

              <strong>
                {currentAttempt?.score ?? score}
              </strong>

              <small>points</small>

            </div>

            {/* Final performance statistics */}
            <div className="focus-stats">

              <div>
                <strong>
                  {currentAttempt?.correct ?? correct}
                </strong>
                <span>Correct</span>
              </div>

              <div>
                <strong>
                  {currentAttempt?.mistakes ?? mistakes}
                </strong>
                <span>Mistakes</span>
              </div>

              <div>
                <strong>
                  {currentAttempt?.accuracy ?? accuracy}%
                </strong>
                <span>Accuracy</span>
              </div>

            </div>

            {/* Session duration and personal best */}
            <div className="focus-result-highlights">

              <div>
                <span>Session Duration</span>

                <strong>
                  {formatTime(
                    currentAttempt?.duration ?? totalTimeSpent
                  )}
                </strong>
              </div>

              <div>
                <span>Personal Best</span>
                <strong>{bestScore} pts</strong>
              </div>

            </div>

            {/* -------------------------------------------------
                13.3.1 PREVIOUS ATTEMPTS
                Displays game history stored in localStorage.
            ------------------------------------------------- */}

            <div className="focus-history-section">

              <div className="focus-history-heading">

                <h2>Previous Attempts</h2>

                <span>{attempts.length} saved</span>

              </div>

              {/* Show an empty message if there are no attempts. */}
              {attempts.length === 0 ? (

                <p className="focus-history-empty">
                  Your completed attempts will appear here.
                </p>

              ) : (

                // Display all saved attempts.
                <div className="focus-history-list">

                  {attempts.map((attempt, index) => (

                    <div
                      className="focus-history-row"
                      key={attempt.id}
                    >

                      {/* Attempt date and label */}
                      <div className="focus-history-info">

                        <strong>
                          {index === 0
                            ? 'Latest Attempt'
                            : `Attempt ${attempts.length - index}`}
                        </strong>

                        <span>
                          {formatDate(attempt.date)}
                        </span>

                      </div>

                      {/* Attempt score and accuracy */}
                      <div className="focus-history-metrics">

                        <strong>
                          {attempt.score} pts
                        </strong>

                        <span>
                          {attempt.accuracy}% · {formatTime(attempt.duration)}
                        </span>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </div>

            {/* Result screen navigation buttons */}
            <div className="focus-result-actions">

              {/* Restart the game */}
              <button
                className="focus-primary-button"
                onClick={startGame}
              >
                Play Again ↻
              </button>

              {/* Return to Game Arena */}
              <Link
                to="/game-arena"
                className="focus-secondary-button"
              >
                Back to Game Arena
              </Link>

            </div>

          </div>

        ) : (

          /* =================================================
              13.4 ACTIVE GAMEPLAY SCREEN
              Displays the board, timer, score and controls.
          ================================================= */

          <div className="focus-game-layout">

            {/* Main gameplay area */}
            <div className="focus-game-main">

              {/* -------------------------------------------
                  13.4.1 SESSION TOOLBAR
                  Displays round information and controls.
              ------------------------------------------- */}

              <div className="focus-session-toolbar">

                <div className="focus-progress">

                  <span>
                    ROUND {currentRound + 1} OF 5
                  </span>

                  <span>
                    ⏱ {timeLeft}s
                  </span>

                </div>

                <div className="focus-session-controls">

                  {/* Pause or resume the game */}
                  <button
                    className="focus-control-button"
                    onClick={() =>
                      setIsPaused((previous) => !previous)
                    }
                    disabled={roundComplete}
                  >
                    {isPaused ? '▶ Resume' : 'Ⅱ Pause'}
                  </button>

                  {/* Open the exit confirmation modal */}
                  <button
                    className="focus-control-button focus-exit-button"
                    onClick={() => setShowEndConfirmation(true)}
                  >
                    End Session
                  </button>

                </div>

              </div>

              {/* -------------------------------------------
                  13.4.2 ROUND PROGRESS BAR
                  Indicates progress through the five rounds.
              ------------------------------------------- */}

              <div className="focus-progress-track">

                <div
                  className="focus-progress-fill"
                  style={{
                    width: `${((currentRound + 1) / 5) * 100}%`,
                  }}
                />

              </div>

              {/* -------------------------------------------
                  13.4.3 TARGET INSTRUCTIONS
                  Displays the symbol that the player must find.
              ------------------------------------------- */}

              <div className="focus-instruction">

                <p>FIND ALL</p>

                <div className="focus-target">
                  {target.target}
                </div>

                <h2>
                  Find all {target.name}
                </h2>

                <span>
                  Select every matching symbol on the board.
                </span>

              </div>

              {/* Live correct and mistake counts */}
              <div className="focus-live-stats">

                <span>✓ {correct} Correct</span>

                <span>✕ {mistakes} Mistakes</span>

              </div>

              {/* -------------------------------------------
                  13.4.4 GAME BOARD
                  Renders the 16 interactive symbol tiles.
              ------------------------------------------- */}

              <div
                className={`focus-board ${
                  isPaused ? 'focus-board-paused' : ''
                }`}
              >

                {board.map((tile) => (

                  <button
                    key={tile.id}

                    // Apply selected styling to already clicked tiles.
                    className={`focus-tile ${
                      selectedTiles.includes(tile.id)
                        ? 'selected'
                        : ''
                    }`}

                    // Handle tile selection.
                    onClick={() => handleTileClick(tile)}

                    // Prevent interaction when paused,
                    // already selected or round is complete.
                    disabled={
                      isPaused ||
                      selectedTiles.includes(tile.id) ||
                      roundComplete
                    }
                  >
                    {tile.symbol}
                  </button>

                ))}

              </div>

              {/* -------------------------------------------
                  13.4.5 PAUSE MESSAGE
                  Displayed when the player pauses the game.
              ------------------------------------------- */}

              {isPaused && !roundComplete && (

                <div className="focus-paused-message">

                  <h2>Game Paused</h2>

                  <p>
                    Your timer is on hold. Resume whenever you're ready.
                  </p>

                  <button
                    className="focus-primary-button"
                    onClick={() => setIsPaused(false)}
                  >
                    Resume Game →
                  </button>

                </div>

              )}

              {/* -------------------------------------------
                  13.4.6 ROUND COMPLETION MESSAGE
                  Displayed when all targets are found or time expires.
              ------------------------------------------- */}

              {roundComplete && (

                <div className="focus-round-message">

                  <h2>
                    {timeLeft > 0
                      ? 'Round Completed!'
                      : 'Time is Up!'}
                  </h2>

                  <p>
                    {timeLeft > 0
                      ? 'Great work! Get ready for the next target.'
                      : 'Move on to the next round and keep focusing.'}
                  </p>

                  {/* Move to the next round or show final results */}
                  <button
                    className="focus-primary-button"
                    onClick={nextRound}
                  >
                    {currentRound === 4
                      ? 'View Results →'
                      : 'Next Round →'}
                  </button>

                </div>

              )}

            </div>

            {/* Sidebar containing the EmotionMonitor component */}
            <aside className="focus-game-sidebar">
              <EmotionMonitor />
            </aside>

          </div>

        )}

      </section>

      {/* =================================================
          13.5 END SESSION CONFIRMATION MODAL
          Asks the player to confirm before exiting.
      ================================================= */}

      {showEndConfirmation && (

        <div
          className="focus-modal-backdrop"
          role="presentation"
        >

          <div
            className="focus-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="focus-confirm-title"
          >

            <div className="focus-modal-icon">
              ⚠️
            </div>

            <h2 id="focus-confirm-title">
              End this session?
            </h2>

            <p>
              Your current progress will not be saved.
              Are you sure you want to leave this game?
            </p>

            <div className="focus-modal-actions">

              {/* Close the modal and continue playing */}
              <button
                className="focus-control-button"
                onClick={() => setShowEndConfirmation(false)}
              >
                Continue Playing
              </button>

              {/* Confirm exit and reset the game */}
              <button
                className="focus-control-button focus-confirm-exit"
                onClick={endSession}
              >
                End Session
              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}

// =====================================================
// 14. EXPORT
// Makes FocusFlow available for routing in App.jsx.
// =====================================================

export default FocusFlow;
