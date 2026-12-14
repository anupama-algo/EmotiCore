
// ============================================================
// 1. IMPORTS
// ============================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import { useTheme } from '../context/ThemeContext';
import './ColorHarmony.css';

import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';


// ============================================================
// 2. GAME CONFIGURATION
// ============================================================

// Key used to store completed game attempts in localStorage.
const HISTORY_KEY = 'emoticoreColorHarmonyAttempts';

// Available colors used in the puzzle.
const COLORS = [
  { id: 'coral', name: 'Coral', value: '#ff7187' },
  { id: 'mint', name: 'Mint', value: '#4de2c5' },
  { id: 'violet', name: 'Violet', value: '#9b83ff' },
  { id: 'sky', name: 'Sky Blue', value: '#65b9ff' },
];

// Each tube can contain a maximum of four colors.
const CAPACITY = 4;

// Total number of tubes in the puzzle.
// Four tubes initially contain colors; two are empty.
const TUBE_COUNT = 6;


// ============================================================
// 3. HELPER FUNCTIONS
// ============================================================

// Generates a new randomized color-sorting puzzle.
function createPuzzle() {

  // Create four balls of each available color.
  const balls = COLORS.flatMap((color) =>
    Array(CAPACITY).fill(color.id)
  );

  let tubes;

  do {

    // Shuffle the balls using the Fisher-Yates algorithm.
    for (let i = balls.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));

      [balls[i], balls[j]] = [balls[j], balls[i]];
    }

    // Distribute shuffled balls into six tubes.
    // First four tubes get four balls each.
    // Last two tubes remain empty.
    tubes = Array.from({ length: TUBE_COUNT }, (_, index) =>
      index < 4
        ? balls.slice(index * CAPACITY, (index + 1) * CAPACITY)
        : []
    );

  // Avoid generating a tube that is already completely
  // filled with a single color.
  } while (
    tubes.slice(0, 4).some(
      (tube) =>
        tube.length === CAPACITY &&
        tube.every((color) => color === tube[0])
    )
  );

  return tubes;
}


// Reads previously saved game attempts from localStorage.
function readHistory() {
  try {
    const value = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    // Make sure the saved value is an array.
    return Array.isArray(value) ? value : [];

  } catch {
    // Return an empty history if stored data is invalid.
    return [];
  }
}


// Converts seconds into minutes and seconds.
function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);

  return `${mins}m ${seconds % 60}s`;
}


// Converts a date into a readable Indian date/time format.
function formatDate(value) {
  const date = new Date(value);

  // Handle invalid date values.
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


// Checks whether all tubes are either empty or completely
// filled with one matching color.
function isSolved(tubes) {
  return tubes.every(
    (tube) =>
      tube.length === 0 ||
      (
        tube.length === CAPACITY &&
        tube.every((color) => color === tube[0])
      )
  );
}


// ============================================================
// 4. MAIN COLOR HARMONY COMPONENT
// ============================================================

function ColorHarmony() {

  // Read the currently selected application theme.
  const { theme } = useTheme();


  // ----------------------------------------------------------
  // 4.1 GAME STATE
  // ----------------------------------------------------------

  // Current arrangement of colors inside all tubes.
  const [tubes, setTubes] = useState(createPuzzle);

  // Index of the currently selected tube.
  const [selectedTube, setSelectedTube] = useState(null);

  // Number of moves performed by the player.
  const [moves, setMoves] = useState(0);

  // Time elapsed during the current game, in seconds.
  const [seconds, setSeconds] = useState(0);

  // Indicates whether the game timer has started.
  const [started, setStarted] = useState(false);

  // Indicates whether the puzzle has been completed.
  const [completed, setCompleted] = useState(false);

  // Previous completed attempts loaded from localStorage.
  const [history, setHistory] = useState(readHistory);

  // Stores previous tube arrangements for the Undo feature.
  const [undoStack, setUndoStack] = useState([]);


  // ----------------------------------------------------------
  // 4.2 REFS AND DERIVED VALUES
  // ----------------------------------------------------------

  // Prevents the same completed game from being saved twice.
  const completionSaved = useRef(false);

  // Calculate the lowest number of moves across saved attempts.
  // useMemo recalculates this value only when history changes.
  const bestMoves = useMemo(
    () =>
      history.reduce(
        (best, item) =>
          Math.min(
            best,
            Number(item.moves) || Infinity
          ),
        Infinity
      ),
    [history]
  );


  // ----------------------------------------------------------
  // 4.3 START OR RESTART GAME
  // ----------------------------------------------------------

  const startNewGame = useCallback(() => {

    // Allow the next completed game to be saved.
    completionSaved.current = false;

    // Generate a fresh puzzle.
    setTubes(createPuzzle());

    // Reset all game-related states.
    setSelectedTube(null);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setCompleted(false);
    setUndoStack([]);

  }, []);


  // ----------------------------------------------------------
  // 4.4 GAME TIMER
  // ----------------------------------------------------------

  useEffect(() => {

    // Timer runs only after the first move
    // and stops when the puzzle is completed.
    if (!started || completed) return undefined;

    const timer = window.setInterval(
      () => setSeconds((value) => value + 1),
      1000
    );

    // Clear the interval when the effect is cleaned up.
    return () => window.clearInterval(timer);

  }, [started, completed]);


  // ----------------------------------------------------------
  // 4.5 SAVE COMPLETED GAME
  // ----------------------------------------------------------

  useEffect(() => {

    // Do nothing if the game is incomplete
    // or this completion has already been saved.
    if (!completed || completionSaved.current) return;

    completionSaved.current = true;

    // Create a record for the completed attempt.
    const record = {
      id: `${Date.now()}`,
      moves,
      duration: seconds,
      date: new Date().toISOString(),
    };


    // Save attempt history in localStorage.
    setHistory((previous) => {
      const updated = [record, ...previous].slice(0, 10);

      try {
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updated)
        );

      } catch (error) {
        console.error(
          'Could not save Color Harmony history:',
          error
        );
      }

      return updated;
    });


    // Save the completed game session to Supabase.
    saveGameSession({
      gameName: 'Color Harmony',
      score: 0,
      duration: seconds,
    })
      .then(({ error }) => {
        if (error) {
          console.error(
            'Color Harmony save failed:',
            error.message
          );
        } else {
          console.log(
            'Color Harmony session saved to Supabase!'
          );
        }
      })
      .catch((error) => {
        console.error(
          'Color Harmony session error:',
          error.message
        );
      });

  }, [completed, moves, seconds]);


  // ----------------------------------------------------------
  // 4.6 POUR COLORS BETWEEN TUBES
  // ----------------------------------------------------------

  const pour = (sourceIndex, targetIndex) => {

    // If the same tube is selected again, deselect it.
    if (sourceIndex === targetIndex) {
      setSelectedTube(null);
      return;
    }

    // Get the source and destination tube.
    const source = tubes[sourceIndex];
    const target = tubes[targetIndex];

    // A source must contain a color.
    // A destination must have available capacity.
    if (!source?.length || target.length >= CAPACITY) {
      return;
    }

    // The topmost color in the source tube.
    const movingColor = source[source.length - 1];

    // The topmost color in the destination tube.
    const targetTop = target[target.length - 1];

    // Colors can only be poured onto an empty tube
    // or a tube whose top color matches.
    if (target.length > 0 && targetTop !== movingColor) {
      return;
    }

    // Calculate how much empty space is available.
    const availableSpace = CAPACITY - target.length;

    // Count consecutive matching colors at the top
    // of the source tube.
    let sameColorCount = 0;

    for (
      let i = source.length - 1;
      i >= 0 && source[i] === movingColor;
      i -= 1
    ) {
      sameColorCount += 1;
    }

    // Move only as many matching colors as will fit.
    const amount = Math.min(
      sameColorCount,
      availableSpace
    );

    // Create copies of all tubes before updating state.
    const next = tubes.map((tube) => [...tube]);

    // Remove colors from the source tube.
    const moved = next[sourceIndex].splice(
      next[sourceIndex].length - amount,
      amount
    );

    // Add those colors to the destination tube.
    next[targetIndex].push(...moved);


    // Save the previous arrangement for the Undo feature.
    setUndoStack((previous) => [
      ...previous,
      tubes.map((tube) => [...tube]),
    ]);

    // Update the game state.
    setTubes(next);
    setMoves((value) => value + 1);
    setStarted(true);
    setSelectedTube(null);


    // Check whether the puzzle is now solved.
    if (isSolved(next)) {
      setCompleted(true);
    }
  };


  // ----------------------------------------------------------
  // 4.7 HANDLE TUBE SELECTION
  // ----------------------------------------------------------

  const handleTubeClick = (index) => {

    // Ignore clicks after the game is completed.
    if (completed) return;

    // First click: select a non-empty source tube.
    if (selectedTube === null) {
      if (tubes[index].length > 0) {
        setSelectedTube(index);
      }

      return;
    }

    // Clicking the selected tube again deselects it.
    if (selectedTube === index) {
      setSelectedTube(null);
      return;
    }

    // Get source and destination tubes.
    const source = tubes[selectedTube];
    const target = tubes[index];

    const sourceTop = source[source.length - 1];
    const targetTop = target[target.length - 1];


    // Check whether the selected move is valid.
    if (
      source.length > 0 &&
      target.length < CAPACITY &&
      (target.length === 0 || targetTop === sourceTop)
    ) {
      // Perform the color transfer.
      pour(selectedTube, index);

    } else if (target.length > 0) {

      // If the destination contains colors,
      // select it as the new source tube.
      setSelectedTube(index);

    } else {

      // Otherwise, clear the current selection.
      setSelectedTube(null);
    }
  };


  // ----------------------------------------------------------
  // 4.8 UNDO LAST MOVE
  // ----------------------------------------------------------

  const undoMove = () => {

    // Undo is unavailable if there is no previous state
    // or the game has already been completed.
    if (!undoStack.length || completed) return;

    // Get the most recent saved arrangement.
    const previous = undoStack[undoStack.length - 1];

    // Restore the previous tube arrangement.
    setTubes(
      previous.map((tube) => [...tube])
    );

    // Remove the restored state from the undo history.
    setUndoStack((stack) => stack.slice(0, -1));

    // Decrease the move count without going below zero.
    setMoves((value) => Math.max(0, value - 1));

    // Clear the selected tube.
    setSelectedTube(null);
  };


  // ----------------------------------------------------------
  // 4.9 CALCULATE DISPLAY VALUES
  // ----------------------------------------------------------

  // Show an em dash if there is no completed attempt yet.
  const currentBest = Number.isFinite(bestMoves)
    ? bestMoves
    : '—';


  // ==========================================================
  // 5. JSX - GAME INTERFACE
  // ==========================================================

  return (
    <main className={`color-harmony-page theme-${theme}`}>

      {/* ----------------------------------------------------
          5.1 PAGE HEADER
      ----------------------------------------------------- */}

      <header className="ch-header">

        <Link to="/game-arena" className="ch-back">
          ← Game Arena
        </Link>

        <span>EMOTICORE · COLOR HARMONY</span>

      </header>


      {/* ----------------------------------------------------
          5.2 GAME CONTENT / RESULT SCREEN
      ----------------------------------------------------- */}

      <section className="ch-shell">

        {!completed ? (

          // ==================================================
          // 5.3 ACTIVE GAME SCREEN
          // ==================================================

          <div className="ch-play-layout">

            <div className="ch-game-content">

              {/* Game introduction */}
              <div className="ch-heading">

                <div className="ch-icon">🎨</div>

                <p className="ch-eyebrow">
                  RELAXATION · PUZZLE GAME
                </p>

                <h1>Color Harmony</h1>

                <p className="ch-subtitle">
                  Sort the colors so every tube contains just one color.
                  Take your time and find your flow.
                </p>

              </div>


              {/* Game statistics */}
              <div className="ch-stats">

                <div>
                  <span>Moves</span>
                  <strong>{moves}</strong>
                </div>

                <div>
                  <span>Time</span>
                  <strong>{formatDuration(seconds)}</strong>
                </div>

                <div>
                  <span>Best moves</span>
                  <strong>{currentBest}</strong>
                </div>

              </div>


              {/* Instructions */}
              <div className="ch-instructions">

                <strong>How to play</strong>

                <span>
                  Choose a tube, then choose a destination.
                  You can pour onto an empty tube or a tube
                  with the same top color.
                </span>

              </div>


              {/* ------------------------------------------------
                  5.4 COLOR SORTING BOARD
              ------------------------------------------------- */}

              <div
                className="ch-board"
                aria-label="Color sorting puzzle"
              >

                {tubes.map((tube, index) => (

                  <button
                    type="button"

                    className={`ch-tube ${
                      selectedTube === index ? 'selected' : ''
                    }`}

                    key={index}

                    onClick={() => handleTubeClick(index)}

                    // Accessible description for each tube.
                    aria-label={`Tube ${index + 1}${
                      tube.length
                        ? `, ${tube.length} colors`
                        : ', empty'
                    }`}

                    aria-pressed={selectedTube === index}
                  >

                    <span className="ch-tube-inner">

                      {/* Render four slots inside every tube. */}
                      {Array.from(
                        { length: CAPACITY },
                        (_, slot) => {

                          // Get the color at the current slot.
                          const color = tube[slot];

                          // Find its corresponding color details.
                          const colorInfo = COLORS.find(
                            (item) => item.id === color
                          );

                          return (

                            <span
                              key={slot}

                              className={`ch-liquid ${
                                color ? 'filled' : ''
                              }`}

                              // Pass the color to CSS using
                              // a custom CSS variable.
                              style={
                                colorInfo
                                  ? {
                                      '--liquid-color':
                                        colorInfo.value,
                                    }
                                  : undefined
                              }
                            />

                          );
                        }
                      )}

                    </span>


                    {/* Tube number */}
                    <span className="ch-tube-number">
                      {index + 1}
                    </span>

                  </button>

                ))}

              </div>


              {/* ------------------------------------------------
                  5.5 COLOR LEGEND
              ------------------------------------------------- */}

              <div className="ch-legend">

                {COLORS.map((color) => (

                  <span key={color.id}>

                    <i
                      style={{
                        background: color.value,
                      }}
                    />

                    {color.name}

                  </span>

                ))}

              </div>


              {/* ------------------------------------------------
                  5.6 GAME CONTROLS
              ------------------------------------------------- */}

              <div className="ch-controls">

                {/* Undo button */}
                <button
                  type="button"
                  className="ch-secondary"
                  onClick={undoMove}
                  disabled={!undoStack.length}
                >
                  ↶ Undo
                </button>


                {/* Restart button */}
                <button
                  type="button"
                  className="ch-primary"
                  onClick={startNewGame}
                >
                  ↻ Restart
                </button>

              </div>

            </div>


            {/* Emotion monitoring component */}
            <EmotionMonitor />

          </div>

        ) : (

          // ==================================================
          // 5.7 GAME COMPLETION SCREEN
          // ==================================================

          <div className="ch-result">

            <div className="ch-icon">🏆</div>

            <p className="ch-eyebrow">
              PUZZLE COMPLETED
            </p>

            <h1>Beautifully Sorted!</h1>

            <p className="ch-subtitle">
              You brought every color into harmony.
            </p>


            {/* Final move count */}
            <div className="ch-result-score">

              <span>Moves Used</span>

              <strong>{moves}</strong>

            </div>


            {/* Final game statistics */}
            <div className="ch-result-stats">

              <div>
                <span>Time Taken</span>
                <strong>{formatDuration(seconds)}</strong>
              </div>

              <div>
                <span>Personal Best</span>
                <strong>{currentBest} moves</strong>
              </div>

            </div>


            {/* ------------------------------------------------
                5.8 PREVIOUS GAME ATTEMPTS
            ------------------------------------------------- */}

            <section className="ch-history">

              <div className="ch-history-heading">

                <h2>Previous Attempts</h2>

                <span>{history.length} saved</span>

              </div>


              {history.length ? (

                // Display saved attempts.
                history.map((item, index) => (

                  <article
                    className="ch-history-row"
                    key={item.id}
                  >

                    <div>

                      <strong>
                        {index === 0
                          ? 'Latest Attempt'
                          : `Attempt ${history.length - index}`}
                      </strong>

                      <span>{formatDate(item.date)}</span>

                    </div>


                    <div className="ch-history-metrics">

                      <strong>{item.moves} moves</strong>

                      <span>
                        {formatDuration(item.duration)}
                      </span>

                    </div>

                  </article>

                ))

              ) : (

                // Empty history message.
                <p className="ch-history-empty">
                  Your completed attempts will appear here.
                </p>

              )}


              <p className="ch-history-note">
                Demo history is saved in this browser only.
              </p>

            </section>


            {/* ------------------------------------------------
                5.9 RESULT SCREEN CONTROLS
            ------------------------------------------------- */}

            <div className="ch-controls">

              {/* Start another game */}
              <button
                type="button"
                className="ch-primary"
                onClick={startNewGame}
              >
                Play Again ↻
              </button>


              {/* Return to Game Arena */}
              <Link
                to="/game-arena"
                className="ch-secondary ch-link-button"
              >
                Back to Game Arena
              </Link>

            </div>

          </div>

        )}

      </section>

    </main>
  );
}


// ============================================================
// 6. EXPORT
// ============================================================

export default ColorHarmony;
