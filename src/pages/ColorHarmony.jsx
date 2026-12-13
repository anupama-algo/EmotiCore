
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './ColorHarmony.css';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';

const HISTORY_KEY = 'emoticoreColorHarmonyAttempts';

const COLORS = [
  { id: 'coral', name: 'Coral', value: '#ff7187' },
  { id: 'mint', name: 'Mint', value: '#4de2c5' },
  { id: 'violet', name: 'Violet', value: '#9b83ff' },
  { id: 'sky', name: 'Sky Blue', value: '#65b9ff' },
];

const CAPACITY = 4;
const TUBE_COUNT = 6;

function createPuzzle() {
  const balls = COLORS.flatMap((color) =>
    Array(CAPACITY).fill(color.id)
  );

  let tubes;

  do {
    for (let i = balls.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [balls[i], balls[j]] = [balls[j], balls[i]];
    }

    tubes = Array.from({ length: TUBE_COUNT }, (_, index) =>
      index < 4
        ? balls.slice(index * CAPACITY, (index + 1) * CAPACITY)
        : []
    );

  } while (
    tubes.slice(0, 4).some(
      (tube) =>
        tube.length === CAPACITY &&
        tube.every((color) => color === tube[0])
    )
  );

  return tubes;
}

function readHistory() {
  try {
    const value = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  return `${mins}m ${seconds % 60}s`;
}

function formatDate(value) {
  const date = new Date(value);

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

function ColorHarmony() {
  const { theme } = useTheme();

  const [tubes, setTubes] = useState(createPuzzle);
  const [selectedTube, setSelectedTube] = useState(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [history, setHistory] = useState(readHistory);
  const [undoStack, setUndoStack] = useState([]);

  // Prevent duplicate session saves
  const completionSaved = useRef(false);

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

  // Start or restart the game
  const startNewGame = useCallback(() => {
    completionSaved.current = false;

    setTubes(createPuzzle());
    setSelectedTube(null);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setCompleted(false);
    setUndoStack([]);
  }, []);

  // Game timer
  useEffect(() => {
    if (!started || completed) return undefined;

    const timer = window.setInterval(
      () => setSeconds((value) => value + 1),
      1000
    );

    return () => window.clearInterval(timer);
  }, [started, completed]);

  // Save completed game locally and to Supabase
  useEffect(() => {
    if (!completed || completionSaved.current) return;

    completionSaved.current = true;

    const record = {
      id: `${Date.now()}`,
      moves,
      duration: seconds,
      date: new Date().toISOString(),
    };

    // Save local history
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

    // Save session to Supabase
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

  // Pour colors between tubes
  const pour = (sourceIndex, targetIndex) => {
    if (sourceIndex === targetIndex) {
      setSelectedTube(null);
      return;
    }

    const source = tubes[sourceIndex];
    const target = tubes[targetIndex];

    if (!source?.length || target.length >= CAPACITY) {
      return;
    }

    const movingColor = source[source.length - 1];
    const targetTop = target[target.length - 1];

    if (target.length > 0 && targetTop !== movingColor) {
      return;
    }

    const availableSpace = CAPACITY - target.length;

    let sameColorCount = 0;

    for (
      let i = source.length - 1;
      i >= 0 && source[i] === movingColor;
      i -= 1
    ) {
      sameColorCount += 1;
    }

    const amount = Math.min(
      sameColorCount,
      availableSpace
    );

    const next = tubes.map((tube) => [...tube]);

    const moved = next[sourceIndex].splice(
      next[sourceIndex].length - amount,
      amount
    );

    next[targetIndex].push(...moved);

    setUndoStack((previous) => [
      ...previous,
      tubes.map((tube) => [...tube]),
    ]);

    setTubes(next);
    setMoves((value) => value + 1);
    setStarted(true);
    setSelectedTube(null);

    if (isSolved(next)) {
      setCompleted(true);
    }
  };

  // Handle tube selection
  const handleTubeClick = (index) => {
    if (completed) return;

    if (selectedTube === null) {
      if (tubes[index].length > 0) {
        setSelectedTube(index);
      }

      return;
    }

    if (selectedTube === index) {
      setSelectedTube(null);
      return;
    }

    const source = tubes[selectedTube];
    const target = tubes[index];

    const sourceTop = source[source.length - 1];
    const targetTop = target[target.length - 1];

    if (
      source.length > 0 &&
      target.length < CAPACITY &&
      (target.length === 0 || targetTop === sourceTop)
    ) {
      pour(selectedTube, index);
    } else if (target.length > 0) {
      setSelectedTube(index);
    } else {
      setSelectedTube(null);
    }
  };

  // Undo last move
  const undoMove = () => {
    if (!undoStack.length || completed) return;

    const previous = undoStack[undoStack.length - 1];

    setTubes(
      previous.map((tube) => [...tube])
    );

    setUndoStack((stack) => stack.slice(0, -1));
    setMoves((value) => Math.max(0, value - 1));
    setSelectedTube(null);
  };

  const currentBest = Number.isFinite(bestMoves)
    ? bestMoves
    : '—';

  return (
    <main className={`color-harmony-page theme-${theme}`}>
      <header className="ch-header">
        <Link to="/game-arena" className="ch-back">
          ← Game Arena
        </Link>

        <span>EMOTICORE · COLOR HARMONY</span>
      </header>

      <section className="ch-shell">
        {!completed ? (
          <div className="ch-play-layout">
            <div className="ch-game-content">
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

              <div className="ch-instructions">
                <strong>How to play</strong>

                <span>
                  Choose a tube, then choose a destination.
                  You can pour onto an empty tube or a tube
                  with the same top color.
                </span>
              </div>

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
                    aria-label={`Tube ${index + 1}${
                      tube.length
                        ? `, ${tube.length} colors`
                        : ', empty'
                    }`}
                    aria-pressed={selectedTube === index}
                  >
                    <span className="ch-tube-inner">
                      {Array.from(
                        { length: CAPACITY },
                        (_, slot) => {
                          const color = tube[slot];

                          const colorInfo = COLORS.find(
                            (item) => item.id === color
                          );

                          return (
                            <span
                              key={slot}
                              className={`ch-liquid ${
                                color ? 'filled' : ''
                              }`}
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

                    <span className="ch-tube-number">
                      {index + 1}
                    </span>
                  </button>
                ))}
              </div>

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

              <div className="ch-controls">
                <button
                  type="button"
                  className="ch-secondary"
                  onClick={undoMove}
                  disabled={!undoStack.length}
                >
                  ↶ Undo
                </button>

                <button
                  type="button"
                  className="ch-primary"
                  onClick={startNewGame}
                >
                  ↻ Restart
                </button>
              </div>
            </div>

            <EmotionMonitor />
          </div>
        ) : (
          <div className="ch-result">
            <div className="ch-icon">🏆</div>

            <p className="ch-eyebrow">
              PUZZLE COMPLETED
            </p>

            <h1>Beautifully Sorted!</h1>

            <p className="ch-subtitle">
              You brought every color into harmony.
            </p>

            <div className="ch-result-score">
              <span>Moves Used</span>
              <strong>{moves}</strong>
            </div>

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

            <section className="ch-history">
              <div className="ch-history-heading">
                <h2>Previous Attempts</h2>
                <span>{history.length} saved</span>
              </div>

              {history.length ? (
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
                <p className="ch-history-empty">
                  Your completed attempts will appear here.
                </p>
              )}

              <p className="ch-history-note">
                Demo history is saved in this browser only.
              </p>
            </section>

            <div className="ch-controls">
              <button
                type="button"
                className="ch-primary"
                onClick={startNewGame}
              >
                Play Again ↻
              </button>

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

export default ColorHarmony;
