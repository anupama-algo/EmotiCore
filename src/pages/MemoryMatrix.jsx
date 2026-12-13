import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './MemoryMatrix.css';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';
const HISTORY_KEY = 'emoticoreMemoryMatrixAttempts';
const GRID_SIZE = 4;
const ROUND_SECONDS = 25;

const LEVELS = [
  { name: 'Warm Up', tiles: 3 },
  { name: 'Getting Focused', tiles: 4 },
  { name: 'Sharp Memory', tiles: 5 },
  { name: 'Brain Boost', tiles: 6 },
  { name: 'Memory Master', tiles: 7 },
];

function readHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makePattern(count) {
  const tiles = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index);

  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles.slice(0, count);
}

function formatDuration(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60);
  return `${mins}m ${totalSeconds % 60}s`;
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

function MemoryMatrix() {
  const { theme } = useTheme();

  const [gameState, setGameState] = useState('intro');
  // States: intro, showing, playing, transition, paused, result
  const [resumeState, setResumeState] = useState('playing');
  const [level, setLevel] = useState(0);
  const [pattern, setPattern] = useState([]);
  const [selectedTiles, setSelectedTiles] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [showSeconds, setShowSeconds] = useState(3);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [message, setMessage] = useState('Memorize the glowing tiles.');
  const [history, setHistory] = useState(readHistory);

  const elapsedRef = useRef(0);
  const finishGuardRef = useRef(false);

  const currentLevel = LEVELS[level];

  const bestScore = useMemo(
    () => history.reduce((best, item) => Math.max(best, Number(item.score) || 0), 0),
    [history]
  );

  const finishGame = useCallback((finalScore, finalLevel, finalMistakes) => {
    if (finishGuardRef.current) return;

    finishGuardRef.current = true;

    const record = {
      id: `${Date.now()}`,
      score: finalScore,
      level: finalLevel,
      mistakes: finalMistakes,
      duration: elapsedRef.current,
      date: new Date().toISOString(),
    };

    const updated = [record, ...readHistory()].slice(0, 10);

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // The game remains playable if browser storage is unavailable.
    }

    setHistory(updated);
     console.log('Memory Matrix finishGame called:', {
  score: finalScore,
  duration: elapsedRef.current,
});
    console.log('Memory Matrix finishGame called:', {
  score: finalScore,
  duration: elapsedRef.current,
});
    saveGameSession({
  gameName: 'Memory Matrix',
  score: finalScore,
  duration: elapsedRef.current,
})
.then((result) => {
  console.log('Memory Matrix Supabase response:', result);

  const { error } = result;

  if (error) {
    console.error('Memory Matrix save failed:', error);
  } else {
    console.log('Memory Matrix session saved successfully!');
  }
})
  .catch((error) => {
    console.error('Memory Matrix session error:', error.message);
  });
    setGameState('result');
  }, []);

  const beginLevel = useCallback((levelIndex) => {
    setLevel(levelIndex);
    setPattern(makePattern(LEVELS[levelIndex].tiles));
    setSelectedTiles([]);
    setSecondsLeft(ROUND_SECONDS);
    setShowSeconds(3);
    setMessage('Memorize the glowing tiles.');
    setGameState('showing');
  }, []);

  const startGame = () => {
    finishGuardRef.current = false;
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    setMistakes(0);
    setScore(0);
    beginLevel(0);
  };

  // The memorization and answer countdowns pause cleanly when the game is paused.
  useEffect(() => {
    if (gameState !== 'showing') return undefined;

    if (showSeconds <= 0) {
      setGameState('playing');
      setMessage('Now select the tiles you remember.');
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setShowSeconds((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [gameState, showSeconds]);

  useEffect(() => {
    if (gameState !== 'playing') return undefined;

    if (secondsLeft <= 0) {
      finishGame(score, level + 1, mistakes + 1);
      setMistakes((value) => value + 1);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [gameState, secondsLeft, finishGame, score, level, mistakes]);

  // Count active play time only; paused time and the intro screen are excluded.
  useEffect(() => {
    if (!['showing', 'playing', 'transition'].includes(gameState)) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [gameState]);

  // A short transition locks the board between completed levels.
  useEffect(() => {
    if (gameState !== 'transition') return undefined;

    const timer = window.setTimeout(() => {
      beginLevel(level + 1);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [gameState, level, beginLevel]);

  const handleTileClick = (tileIndex) => {
    if (gameState !== 'playing' || selectedTiles.includes(tileIndex)) return;

    if (pattern.includes(tileIndex)) {
      const nextSelected = [...selectedTiles, tileIndex];
      const nextScore = score + 10;

      setSelectedTiles(nextSelected);
      setScore(nextScore);

      if (nextSelected.length === pattern.length) {
        if (level === LEVELS.length - 1) {
          finishGame(nextScore, LEVELS.length, mistakes);
        } else {
          setMessage('Perfect! Get ready for the next level.');
          setGameState('transition');
        }
      }

      return;
    }

    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    setSelectedTiles((previous) => [...previous, tileIndex]);
    setMessage('That tile was not part of the pattern. Keep going!');

    if (nextMistakes >= 3) {
      finishGame(score, level + 1, nextMistakes);
    }
  };

  const pauseGame = () => {
    if (gameState !== 'showing' && gameState !== 'playing') return;

    setResumeState(gameState);
    setGameState('paused');
  };

  const resumeGame = () => {
    setGameState(resumeState);
  };

  const resetGame = () => {
    finishGuardRef.current = false;
    elapsedRef.current = 0;
    setGameState('intro');
    setResumeState('playing');
    setLevel(0);
    setPattern([]);
    setSelectedTiles([]);
    setMistakes(0);
    setScore(0);
    setSecondsLeft(ROUND_SECONDS);
    setShowSeconds(3);
    setElapsedSeconds(0);
    setMessage('Memorize the glowing tiles.');
  };

  const isGameActive = ['showing', 'playing', 'transition', 'paused'].includes(gameState);

  return (
    <main className={`memory-matrix-page theme-${theme}`}>
      <header className="mm-header">
        <Link to="/game-arena" className="mm-back">← Back to Game Arena</Link>
        <span className="mm-brand">EMOTICORE · BRAIN GAMES</span>
      </header>

      <section className="mm-shell">
        <div className="mm-heading">
          <div className="mm-icon">🧩</div>
          <span className="mm-eyebrow">VISUAL MEMORY CHALLENGE</span>
          <h1>Memory <span>Matrix</span></h1>
          <p>Remember the glowing pattern, then recreate it from memory.</p>
        </div>

        {gameState === 'intro' && (
          <div className="mm-intro">
            <div className="mm-how">
              <div><strong>01</strong><span>Watch the tiles glow for a moment.</span></div>
              <div><strong>02</strong><span>Remember their positions on the grid.</span></div>
              <div><strong>03</strong><span>Select the same tiles before time runs out.</span></div>
            </div>

            <div className="mm-stats-row">
              <div><strong>5</strong><span>Levels</span></div>
              <div><strong>25s</strong><span>Per level</span></div>
              <div><strong>3</strong><span>Max mistakes</span></div>
            </div>

            <button className="mm-primary" onClick={startGame} type="button">
              Start Challenge <span>↗</span>
            </button>
            <p className="mm-best">
              Personal best: <strong>{bestScore ? `${bestScore} points` : 'No score yet'}</strong>
            </p>
          </div>
        )}

        {isGameActive && (
          <div className="mm-play-layout">
            <div className="mm-game">
            <div className="mm-game-stats">
              <div><span>LEVEL</span><strong>{level + 1} / {LEVELS.length}</strong></div>
              <div><span>SCORE</span><strong>{score}</strong></div>
              <div>
                <span>TIME LEFT</span>
                <strong className={secondsLeft <= 7 ? 'mm-time-low' : ''}>{secondsLeft}s</strong>
              </div>
              <div><span>MISTAKES</span><strong>{mistakes} / 3</strong></div>
            </div>

            <div className="mm-progress" aria-label={`Level ${level + 1} of ${LEVELS.length}`}>
              {LEVELS.map((item, index) => (
                <span key={item.name} className={index <= level ? 'done' : ''} />
              ))}
            </div>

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

            <div className={`mm-grid ${gameState === 'paused' ? 'is-paused' : ''}`}>
              {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
                const isPattern = pattern.includes(index);
                const isSelected = selectedTiles.includes(index);
                const isCorrect = isSelected && isPattern;
                const isWrong = isSelected && !isPattern;

                return (
                  <button
                    key={index}
                    type="button"
                    className={[
                      'mm-tile',
                      gameState === 'showing' && isPattern ? 'is-glowing' : '',
                      isCorrect ? 'is-correct' : '',
                      isWrong ? 'is-wrong' : '',
                    ].join(' ')}
                    onClick={() => handleTileClick(index)}
                    disabled={gameState !== 'playing' || isSelected}
                    aria-label={`Tile ${index + 1}${isSelected ? (isCorrect ? ', correct' : ', incorrect') : ''}`}
                  >
                    {gameState === 'showing' && isPattern
                      ? <span>✦</span>
                      : isCorrect
                        ? <span>✓</span>
                        : isWrong
                          ? <span>×</span>
                          : ''}
                  </button>
                );
              })}
            </div>

            <div className="mm-game-actions">
              {gameState === 'paused' ? (
                <button className="mm-primary" onClick={resumeGame} type="button">Resume</button>
              ) : (
                <button
                  className="mm-secondary"
                  onClick={pauseGame}
                  type="button"
                  disabled={gameState === 'transition'}
                >
                  Ⅱ Pause
                </button>
              )}
              <button className="mm-secondary" onClick={resetGame} type="button">End Session</button>
            </div>

            <p className="mm-hint">Correct tile: +10 points · 3 mistakes end the challenge</p>
            </div>
            <EmotionMonitor />
          </div>
        )}

        {gameState === 'result' && (
          <div className="mm-result">
            <div className="mm-result-icon">{level >= LEVELS.length ? '🏆' : '🧠'}</div>
            <span className="mm-eyebrow">CHALLENGE COMPLETE</span>
            <h2>{level >= LEVELS.length ? 'Memory Master!' : 'Great effort!'}</h2>
            <p>
              {level >= LEVELS.length
                ? 'You completed every level. Your memory is on a roll!'
                : 'Every round is a chance to sharpen your focus. Try again and beat your score.'}
            </p>

            <div className="mm-result-stats">
              <div><strong>{score}</strong><span>Final score</span></div>
              <div><strong>{Math.min(level + 1, LEVELS.length)} / {LEVELS.length}</strong><span>Levels reached</span></div>
              <div><strong>{mistakes}</strong><span>Mistakes</span></div>
              <div><strong>{formatDuration(elapsedSeconds)}</strong><span>Duration</span></div>
            </div>

            <div className="mm-result-actions">
              <button className="mm-primary" onClick={startGame} type="button">Play Again ↗</button>
              <button className="mm-secondary" onClick={resetGame} type="button">Back to Intro</button>
            </div>
          </div>
        )}
      </section>

      <section className="mm-history">
        <div className="mm-history-heading">
          <div>
            <span className="mm-eyebrow">YOUR PROGRESS</span>
            <h2>Previous Attempts</h2>
          </div>
          <span className="mm-history-count">{history.length} / 10 saved</span>
        </div>

        {history.length ? (
          <div className="mm-history-list">
            {history.map((item) => (
              <article className="mm-history-item" key={item.id}>
                <div className="mm-history-score">
                  <strong>{item.score}</strong><span>points</span>
                </div>
                <div className="mm-history-detail">
                  <strong>Level {item.level} reached</strong>
                  <span>{formatDate(item.date)}</span>
                </div>
                <div className="mm-history-meta">
                  <strong>{item.mistakes} mistakes</strong>
                  <span>{formatDuration(item.duration)}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mm-empty-history">Your completed challenges will appear here.</p>
        )}
      </section>
    </main>
  );
}

export default MemoryMatrix;
