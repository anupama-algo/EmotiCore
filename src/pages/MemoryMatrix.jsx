
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

import './MemoryMatrix.css';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';


// ============================================================
// 1. GAME CONFIGURATION
// ============================================================

// localStorage key for completed Memory Matrix attempts.
const HISTORY_KEY = 'emoticoreMemoryMatrixAttempts';

// Grid contains 4 rows and 4 columns = 16 tiles.
const GRID_SIZE = 4;

// Time allowed for each level.
const ROUND_SECONDS = 25;


// Level progression: each level increases the number
// of tiles the player needs to memorize.
const LEVELS = [
  { name: 'Warm Up', tiles: 3 },
  { name: 'Getting Focused', tiles: 4 },
  { name: 'Sharp Memory', tiles: 5 },
  { name: 'Brain Boost', tiles: 6 },
  { name: 'Memory Master', tiles: 7 },
];


// ============================================================
// 2. HELPER FUNCTIONS
// ============================================================

// Read previous attempts from browser localStorage.
function readHistory() {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    // Return only valid array data.
    return Array.isArray(parsed) ? parsed : [];

  } catch {
    // Return an empty history if stored data is invalid.
    return [];
  }
}


// Generate a random pattern of tile positions.
function makePattern(count) {

  // Create an array of all 16 tile indexes: 0 to 15.
  const tiles = Array.from(
    { length: GRID_SIZE * GRID_SIZE },
    (_, index) => index
  );


  // Shuffle the tile indexes using Fisher-Yates algorithm.
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));

    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // Return only the requested number of random positions.
  return tiles.slice(0, count);
}


// Convert seconds into minutes and seconds.
function formatDuration(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60);

  return `${mins}m ${totalSeconds % 60}s`;
}


// Format date and time for the attempt history.
function formatDate(value) {
  const date = new Date(value);

  // Handle invalid dates.
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}


// ============================================================
// 3. MAIN MEMORY MATRIX COMPONENT
// ============================================================

function MemoryMatrix() {

  // Get the current application theme.
  const { theme } = useTheme();


  // ----------------------------------------------------------
  // 3.1 GAME STATE
  // ----------------------------------------------------------

  // Controls which screen or phase of the game is active.
  // Possible states:
  // intro, showing, playing, transition, paused, result
  const [gameState, setGameState] = useState('intro');

  // Stores the state that should resume after pausing.
  const [resumeState, setResumeState] = useState('playing');

  // Current level index. Starts from 0.
  const [level, setLevel] = useState(0);

  // Array of tile indexes that form the current pattern.
  const [pattern, setPattern] = useState([]);

  // Stores the tiles selected by the player.
  const [selectedTiles, setSelectedTiles] = useState([]);

  // Total incorrect selections.
  const [mistakes, setMistakes] = useState(0);

  // Current game score.
  const [score, setScore] = useState(0);

  // Remaining time for the current level.
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);

  // Countdown displayed while the pattern is visible.
  const [showSeconds, setShowSeconds] = useState(3);

  // Total active time spent playing the game.
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Message displayed to guide the player.
  const [message, setMessage] = useState(
    'Memorize the glowing tiles.'
  );

  // Previously completed game attempts.
  const [history, setHistory] = useState(readHistory);


  // ----------------------------------------------------------
  // 3.2 REFS AND DERIVED VALUES
  // ----------------------------------------------------------

  // Ref stores elapsed time without relying on React state
  // inside asynchronous game completion logic.
  const elapsedRef = useRef(0);

  // Prevents the same game from being saved multiple times.
  const finishGuardRef = useRef(false);

  // Get the configuration of the current level.
  const currentLevel = LEVELS[level];

  // Calculate the highest score from saved attempts.
  // Recalculates only when history changes.
  const bestScore = useMemo(
    () =>
      history.reduce(
        (best, item) =>
          Math.max(best, Number(item.score) || 0),
        0
      ),
    [history]
  );


  // ----------------------------------------------------------
  // 3.3 FINISH GAME AND SAVE RESULT
  // ----------------------------------------------------------

  const finishGame = useCallback(
    (finalScore, finalLevel, finalMistakes) => {

      // Stop duplicate completion and saving.
      if (finishGuardRef.current) return;

      finishGuardRef.current = true;


      // Create a record for the completed attempt.
      const record = {
        id: `${Date.now()}`,
        score: finalScore,
        level: finalLevel,
        mistakes: finalMistakes,
        duration: elapsedRef.current,
        date: new Date().toISOString(),
      };


      // Save the latest 10 attempts in localStorage.
      const updated = [record, ...readHistory()].slice(0, 10);

      try {
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updated)
        );

      } catch {
        // The game remains playable if browser storage
        // is unavailable.
      }

      // Update the history shown in the UI.
      setHistory(updated);


      // Log the completion details.
      console.log('Memory Matrix finishGame called:', {
        score: finalScore,
        duration: elapsedRef.current,
      });

      console.log('Memory Matrix finishGame called:', {
        score: finalScore,
        duration: elapsedRef.current,
      });


      // Save the completed session to Supabase.
      saveGameSession({
        gameName: 'Memory Matrix',
        score: finalScore,
        duration: elapsedRef.current,
      })
        .then((result) => {
          console.log(
            'Memory Matrix Supabase response:',
            result
          );

          const { error } = result;

          if (error) {
            console.error(
              'Memory Matrix save failed:',
              error
            );
          } else {
            console.log(
              'Memory Matrix session saved successfully!'
            );
          }
        })
        .catch((error) => {
          console.error(
            'Memory Matrix session error:',
            error.message
          );
        });


      // Show the final result screen.
      setGameState('result');

    },
    []
  );


  // ----------------------------------------------------------
  // 3.4 BEGIN A LEVEL
  // ----------------------------------------------------------

  const beginLevel = useCallback((levelIndex) => {

    // Update the current level.
    setLevel(levelIndex);

    // Generate a random pattern based on level difficulty.
    setPattern(
      makePattern(LEVELS[levelIndex].tiles)
    );

    // Reset selections and level timer.
    setSelectedTiles([]);
    setSecondsLeft(ROUND_SECONDS);

    // Show the pattern for three seconds.
    setShowSeconds(3);

    // Reset the instruction message.
    setMessage('Memorize the glowing tiles.');

    // Enter the pattern-display phase.
    setGameState('showing');

  }, []);


  // ----------------------------------------------------------
  // 3.5 START A NEW GAME
  // ----------------------------------------------------------

  const startGame = () => {

    // Allow a new game to be saved when completed.
    finishGuardRef.current = false;

    // Reset elapsed time.
    elapsedRef.current = 0;
    setElapsedSeconds(0);

    // Reset score and mistakes.
    setMistakes(0);
    setScore(0);

    // Start from the first level.
    beginLevel(0);
  };


  // ============================================================
  // 4. GAME TIMER AND PHASE EFFECTS
  // ============================================================


  // ----------------------------------------------------------
  // 4.1 PATTERN MEMORIZATION COUNTDOWN
  // ----------------------------------------------------------

  useEffect(() => {

    // Run only while the pattern is being shown.
    if (gameState !== 'showing') return undefined;


    // Once the countdown reaches zero,
    // switch to the tile-selection phase.
    if (showSeconds <= 0) {
      setGameState('playing');
      setMessage('Now select the tiles you remember.');

      return undefined;
    }


    // Decrease the countdown every second.
    const timer = window.setTimeout(() => {
      setShowSeconds((value) => value - 1);
    }, 1000);


    // Clear timeout when the effect runs again
    // or the component unmounts.
    return () => window.clearTimeout(timer);

  }, [gameState, showSeconds]);


  // ----------------------------------------------------------
  // 4.2 LEVEL ANSWER COUNTDOWN
  // ----------------------------------------------------------

  useEffect(() => {

    // Run only during the answer phase.
    if (gameState !== 'playing') return undefined;


    // If time runs out, finish the game.
    if (secondsLeft <= 0) {
      finishGame(score, level + 1, mistakes + 1);

      // Record the timeout as an additional mistake.
      setMistakes((value) => value + 1);

      return undefined;
    }


    // Decrease remaining time every second.
    const timer = window.setTimeout(() => {
      setSecondsLeft((value) => value - 1);
    }, 1000);


    return () => window.clearTimeout(timer);

  }, [
    gameState,
    secondsLeft,
    finishGame,
    score,
    level,
    mistakes,
  ]);


  // ----------------------------------------------------------
  // 4.3 TOTAL ACTIVE GAME TIME
  // ----------------------------------------------------------

  useEffect(() => {

    // Count time only during active game phases.
    // Intro, paused and result phases are excluded.
    if (
      !['showing', 'playing', 'transition'].includes(gameState)
    ) {
      return undefined;
    }


    // Increase elapsed time once every second.
    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
    }, 1000);


    return () => window.clearInterval(timer);

  }, [gameState]);


  // ----------------------------------------------------------
  // 4.4 TRANSITION BETWEEN LEVELS
  // ----------------------------------------------------------

  useEffect(() => {

    // Run only after a level has been completed.
    if (gameState !== 'transition') return undefined;


    // Wait briefly before starting the next level.
    const timer = window.setTimeout(() => {
      beginLevel(level + 1);
    }, 700);


    return () => window.clearTimeout(timer);

  }, [gameState, level, beginLevel]);


  // ============================================================
  // 5. GAME INTERACTION FUNCTIONS
  // ============================================================


  // ----------------------------------------------------------
  // 5.1 HANDLE TILE SELECTION
  // ----------------------------------------------------------

  const handleTileClick = (tileIndex) => {

    // Ignore clicks outside the playing phase.
    // Also prevent selecting the same tile twice.
    if (
      gameState !== 'playing' ||
      selectedTiles.includes(tileIndex)
    ) {
      return;
    }


    // Check whether the selected tile belongs to the pattern.
    if (pattern.includes(tileIndex)) {

      // Add the correct tile to selected tiles.
      const nextSelected = [...selectedTiles, tileIndex];

      // Award 10 points for a correct selection.
      const nextScore = score + 10;

      setSelectedTiles(nextSelected);
      setScore(nextScore);


      // Check whether all pattern tiles have been selected.
      if (nextSelected.length === pattern.length) {

        // If this is the final level, finish the game.
        if (level === LEVELS.length - 1) {
          finishGame(
            nextScore,
            LEVELS.length,
            mistakes
          );

        } else {

          // Otherwise, prepare the next level.
          setMessage(
            'Perfect! Get ready for the next level.'
          );

          setGameState('transition');
        }
      }

      return;
    }


    // --------------------------------------------------------
    // Incorrect tile selection
    // --------------------------------------------------------

    const nextMistakes = mistakes + 1;

    setMistakes(nextMistakes);

    // Keep the incorrect tile selected so the player
    // can see which tile was wrong.
    setSelectedTiles((previous) => [
      ...previous,
      tileIndex,
    ]);

    setMessage(
      'That tile was not part of the pattern. Keep going!'
    );


    // Three mistakes end the challenge.
    if (nextMistakes >= 3) {
      finishGame(
        score,
        level + 1,
        nextMistakes
      );
    }
  };


  // ----------------------------------------------------------
  // 5.2 PAUSE GAME
  // ----------------------------------------------------------

  const pauseGame = () => {

    // Pause is available only during pattern display
    // or the tile-selection phase.
    if (
      gameState !== 'showing' &&
      gameState !== 'playing'
    ) {
      return;
    }

    // Remember which phase should resume.
    setResumeState(gameState);

    // Change the game state to paused.
    setGameState('paused');
  };


  // ----------------------------------------------------------
  // 5.3 RESUME GAME
  // ----------------------------------------------------------

  const resumeGame = () => {

    // Restore the phase that was active before pausing.
    setGameState(resumeState);
  };


  // ----------------------------------------------------------
  // 5.4 RESET GAME / END SESSION
  // ----------------------------------------------------------

  const resetGame = () => {

    // Reset completion guard and elapsed time.
    finishGuardRef.current = false;
    elapsedRef.current = 0;

    // Return to the intro screen.
    setGameState('intro');
    setResumeState('playing');

    // Reset level and pattern.
    setLevel(0);
    setPattern([]);

    // Reset all game values.
    setSelectedTiles([]);
    setMistakes(0);
    setScore(0);
    setSecondsLeft(ROUND_SECONDS);
    setShowSeconds(3);
    setElapsedSeconds(0);

    // Restore the default instruction.
    setMessage('Memorize the glowing tiles.');
  };


  // ----------------------------------------------------------
  // 5.5 CHECK WHETHER GAME IS ACTIVE
  // ----------------------------------------------------------

  // Used to decide whether the game interface
  // should be displayed.
  const isGameActive = [
    'showing',
    'playing',
    'transition',
    'paused',
  ].includes(gameState);


  // ============================================================
  // 6. JSX - GAME INTERFACE
  // ============================================================

  return (
    <main className={`memory-matrix-page theme-${theme}`}>

      {/* ------------------------------------------------------
          6.1 PAGE HEADER
      ------------------------------------------------------- */}

      <header className="mm-header">

        <Link to="/game-arena" className="mm-back">
          ← Back to Game Arena
        </Link>

        <span className="mm-brand">
          EMOTICORE · BRAIN GAMES
        </span>

      </header>


      <section className="mm-shell">

        {/* ----------------------------------------------------
            6.2 GAME INTRODUCTION
        ----------------------------------------------------- */}

        <div className="mm-heading">

          <div className="mm-icon">🧩</div>

          <span className="mm-eyebrow">
            VISUAL MEMORY CHALLENGE
          </span>

          <h1>
            Memory <span>Matrix</span>
          </h1>

          <p>
            Remember the glowing pattern, then recreate it
            from memory.
          </p>

        </div>


        {/* ----------------------------------------------------
            6.3 INTRO SCREEN
        ----------------------------------------------------- */}

        {gameState === 'intro' && (

          <div className="mm-intro">

            {/* How to play instructions */}
            <div className="mm-how">

              <div>
                <strong>01</strong>
                <span>
                  Watch the tiles glow for a moment.
                </span>
              </div>

              <div>
                <strong>02</strong>
                <span>
                  Remember their positions on the grid.
                </span>
              </div>

              <div>
                <strong>03</strong>
                <span>
                  Select the same tiles before time runs out.
                </span>
              </div>

            </div>


            {/* Game configuration summary */}
            <div className="mm-stats-row">

              <div>
                <strong>5</strong>
                <span>Levels</span>
              </div>

              <div>
                <strong>25s</strong>
                <span>Per level</span>
              </div>

              <div>
                <strong>3</strong>
                <span>Max mistakes</span>
              </div>

            </div>


            {/* Start game */}
            <button
              className="mm-primary"
              onClick={startGame}
              type="button"
            >
              Start Challenge <span>↗</span>
            </button>


            {/* Best score from saved history */}
            <p className="mm-best">
              Personal best:{' '}
              <strong>
                {bestScore
                  ? `${bestScore} points`
                  : 'No score yet'}
              </strong>
            </p>

          </div>

        )}


        {/* ----------------------------------------------------
            6.4 ACTIVE GAME SCREEN
        ----------------------------------------------------- */}

        {isGameActive && (

          <div className="mm-play-layout">

            <div className="mm-game">

              {/* Game statistics */}
              <div className="mm-game-stats">

                <div>
                  <span>LEVEL</span>
                  <strong>
                    {level + 1} / {LEVELS.length}
                  </strong>
                </div>

                <div>
                  <span>SCORE</span>
                  <strong>{score}</strong>
                </div>

                <div>
                  <span>TIME LEFT</span>
                  <strong
                    className={
                      secondsLeft <= 7 ? 'mm-time-low' : ''
                    }
                  >
                    {secondsLeft}s
                  </strong>
                </div>

                <div>
                  <span>MISTAKES</span>
                  <strong>{mistakes} / 3</strong>
                </div>

              </div>


              {/* Level progress indicator */}
              <div
                className="mm-progress"
                aria-label={`Level ${level + 1} of ${LEVELS.length}`}
              >

                {LEVELS.map((item, index) => (

                  <span
                    key={item.name}
                    className={index <= level ? 'done' : ''}
                  />

                ))}

              </div>


              {/* Dynamic game instruction */}
              <div className="mm-instruction">

                <strong>
                  {gameState === 'showing'
                    ? `Memorize! ${showSeconds}`
                    : gameState === 'paused'
                      ? 'Game paused'
                      : gameState === 'transition'
                        ? 'Level complete!'
                        : currentLevel.name}
                </strong>

                <span>
                  {gameState === 'paused'
                    ? 'Your game is paused. Resume when you are ready.'
                    : gameState === 'transition'
                      ? 'Get ready for the next pattern…'
                      : message}
                </span>

              </div>


              {/* ------------------------------------------------
                  6.5 MEMORY GRID
              ------------------------------------------------- */}

              <div
                className={`mm-grid ${
                  gameState === 'paused' ? 'is-paused' : ''
                }`}
              >

                {Array.from(
                  { length: GRID_SIZE * GRID_SIZE },
                  (_, index) => {

                    // Is this tile part of the original pattern?
                    const isPattern = pattern.includes(index);

                    // Has the player selected this tile?
                    const isSelected = selectedTiles.includes(index);

                    // Correctly selected tile.
                    const isCorrect = isSelected && isPattern;

                    // Incorrectly selected tile.
                    const isWrong = isSelected && !isPattern;


                    return (

                      <button
                        key={index}
                        type="button"

                        // Apply CSS classes based on tile state.
                        className={[
                          'mm-tile',
                          gameState === 'showing' && isPattern
                            ? 'is-glowing'
                            : '',
                          isCorrect ? 'is-correct' : '',
                          isWrong ? 'is-wrong' : '',
                        ].join(' ')}

                        onClick={() => handleTileClick(index)}

                        // Tiles are clickable only during playing.
                        disabled={
                          gameState !== 'playing' || isSelected
                        }

                        aria-label={`Tile ${index + 1}${
                          isSelected
                            ? (
                                isCorrect
                                  ? ', correct'
                                  : ', incorrect'
                              )
                            : ''
                        }`}
                      >

                        {/* Show the pattern, correct mark,
                            incorrect mark, or an empty tile. */}
                        {gameState === 'showing' && isPattern
                          ? <span>✦</span>
                          : isCorrect
                            ? <span>✓</span>
                            : isWrong
                              ? <span>×</span>
                              : ''}

                      </button>

                    );
                  }
                )}

              </div>


              {/* ------------------------------------------------
                  6.6 GAME ACTIONS
              ------------------------------------------------- */}

              <div className="mm-game-actions">

                {gameState === 'paused' ? (

                  // Resume button appears while paused.
                  <button
                    className="mm-primary"
                    onClick={resumeGame}
                    type="button"
                  >
                    Resume
                  </button>

                ) : (

                  // Pause button appears during active play.
                  <button
                    className="mm-secondary"
                    onClick={pauseGame}
                    type="button"
                    disabled={gameState === 'transition'}
                  >
                    Ⅱ Pause
                  </button>

                )}


                {/* End the current session and return to intro. */}
                <button
                  className="mm-secondary"
                  onClick={resetGame}
                  type="button"
                >
                  End Session
                </button>

              </div>


              <p className="mm-hint">
                Correct tile: +10 points · 3 mistakes end the challenge
              </p>

            </div>


            {/* Emotion monitoring panel */}
            <EmotionMonitor />

          </div>

        )}


        {/* ----------------------------------------------------
            6.7 RESULT SCREEN
        ----------------------------------------------------- */}

        {gameState === 'result' && (

          <div className="mm-result">

            <div className="mm-result-icon">
              {level >= LEVELS.length ? '🏆' : '🧠'}
            </div>

            <span className="mm-eyebrow">
              CHALLENGE COMPLETE
            </span>


            {/* Result heading depends on completed levels. */}
            <h2>
              {level >= LEVELS.length
                ? 'Memory Master!'
                : 'Great effort!'}
            </h2>


            <p>
              {level >= LEVELS.length
                ? 'You completed every level. Your memory is on a roll!'
                : 'Every round is a chance to sharpen your focus. Try again and beat your score.'}
            </p>


            {/* Final game statistics */}
            <div className="mm-result-stats">

              <div>
                <strong>{score}</strong>
                <span>Final score</span>
              </div>

              <div>
                <strong>
                  {Math.min(level + 1, LEVELS.length)} / {LEVELS.length}
                </strong>
                <span>Levels reached</span>
              </div>

              <div>
                <strong>{mistakes}</strong>
                <span>Mistakes</span>
              </div>

              <div>
                <strong>
                  {formatDuration(elapsedSeconds)}
                </strong>
                <span>Duration</span>
              </div>

            </div>


            {/* Result screen actions */}
            <div className="mm-result-actions">

              <button
                className="mm-primary"
                onClick={startGame}
                type="button"
              >
                Play Again ↗
              </button>

              <button
                className="mm-secondary"
                onClick={resetGame}
                type="button"
              >
                Back to Intro
              </button>

            </div>

          </div>

        )}

      </section>


      {/* ======================================================
          7. PREVIOUS ATTEMPTS / GAME HISTORY
      ======================================================= */}

      <section className="mm-history">

        <div className="mm-history-heading">

          <div>
            <span className="mm-eyebrow">
              YOUR PROGRESS
            </span>

            <h2>Previous Attempts</h2>
          </div>

          <span className="mm-history-count">
            {history.length} / 10 saved
          </span>

        </div>


        {history.length ? (

          // Display all saved attempts.
          <div className="mm-history-list">

            {history.map((item) => (

              <article
                className="mm-history-item"
                key={item.id}
              >

                {/* Score */}
                <div className="mm-history-score">
                  <strong>{item.score}</strong>
                  <span>points</span>
                </div>


                {/* Level and date */}
                <div className="mm-history-detail">
                  <strong>
                    Level {item.level} reached
                  </strong>

                  <span>
                    {formatDate(item.date)}
                  </span>
                </div>


                {/* Mistakes and duration */}
                <div className="mm-history-meta">
                  <strong>
                    {item.mistakes} mistakes
                  </strong>

                  <span>
                    {formatDuration(item.duration)}
                  </span>
                </div>

              </article>

            ))}

          </div>

        ) : (

          // Empty history message.
          <p className="mm-empty-history">
            Your completed challenges will appear here.
          </p>

        )}

      </section>

    </main>
  );
}


// ============================================================
// 8. EXPORT
// ============================================================

export default MemoryMatrix;
