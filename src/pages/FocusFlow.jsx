import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './FocusFlow.css';
import EmotionMonitor from '../components/EmotionMonitor';
import { saveGameSession } from '../services/gameService';
const rounds = [
  { target: '⭐', name: 'stars' },
  { target: '🔵', name: 'blue circles' },
  { target: '🔺', name: 'triangles' },
  { target: '🟣', name: 'purple circles' },
  { target: '⚡', name: 'lightning bolts' }
];

const distractors = ['🌙', '❤️', '🍀', '☀️', '🎈', '💎'];
const HISTORY_KEY = 'emoticoreFocusFlowAttempts';

const readAttempts = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const createBoard = (target) => {
  const tiles = [
    ...Array(5).fill(target),
    ...Array(11).fill(null).map(() => distractors[Math.floor(Math.random() * distractors.length)])
  ];

  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles.map((symbol, index) => ({
    id: index,
    symbol,
    isTarget: symbol === target
  }));
};

function FocusFlow() {
  const { theme } = useTheme();
  const [gameStarted, setGameStarted] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);
  const [board, setBoard] = useState([]);
  const [selectedTiles, setSelectedTiles] = useState([]);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [roundComplete, setRoundComplete] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [attempts, setAttempts] = useState(readAttempts);
  const [currentAttempt, setCurrentAttempt] = useState(null);

  const target = rounds[currentRound];
  const score = Math.max(0, correct * 10 - mistakes * 2);
  const accuracy = correct + mistakes === 0
    ? 0
    : Math.round((correct / (correct + mistakes)) * 100);
  const bestScore = attempts.reduce((best, attempt) => Math.max(best, attempt.score || 0), 0);

  const startRound = (roundIndex) => {
    setCurrentRound(roundIndex);
    setBoard(createBoard(rounds[roundIndex].target));
    setSelectedTiles([]);
    setTimeLeft(30);
    setRoundComplete(false);
    setIsPaused(false);
  };

  const startGame = () => {
    setCorrect(0);
    setMistakes(0);
    setTotalTimeSpent(0);
    setCurrentAttempt(null);
    setGameComplete(false);
    setShowEndConfirmation(false);
    setGameStarted(true);
    startRound(0);
  };

  useEffect(() => {
    if (!gameStarted || isPaused || roundComplete || gameComplete || timeLeft <= 0) return undefined;
    const timer = setTimeout(() => setTimeLeft((previous) => previous - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameStarted, isPaused, roundComplete, gameComplete, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && gameStarted && !roundComplete && !isPaused) {
      setRoundComplete(true);
    }
  }, [timeLeft, gameStarted, roundComplete, isPaused]);

  const handleTileClick = (tile) => {
    if (isPaused || selectedTiles.includes(tile.id) || roundComplete || gameComplete) return;
    setSelectedTiles((previous) => [...previous, tile.id]);

    if (tile.isTarget) {
      setCorrect((previous) => previous + 1);
      const foundTargets = board.filter(
        (item) => item.isTarget && (selectedTiles.includes(item.id) || item.id === tile.id)
      ).length;
      if (foundTargets === 5) setRoundComplete(true);
    } else {
      setMistakes((previous) => previous + 1);
    }
  };

  const nextRound = () => {
    const completedDuration = totalTimeSpent + (30 - timeLeft);
    setTotalTimeSpent(completedDuration);

    if (currentRound === rounds.length - 1) {
      const finalScore = Math.max(0, correct * 10 - mistakes * 2);
      const finalAccuracy = correct + mistakes === 0
        ? 0
        : Math.round((correct / (correct + mistakes)) * 100);
      const attempt = {
        id: `${Date.now()}`,
        game: 'Focus Flow',
        date: new Date().toISOString(),
        score: finalScore,
        correct,
        mistakes,
        accuracy: finalAccuracy,
        duration: completedDuration
      };

      const updatedAttempts = [attempt, ...attempts].slice(0, 20);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedAttempts));
      } catch (error) {
        console.error('Unable to save Focus Flow attempt:', error);
      }
   setAttempts(updatedAttempts);

// Show final results
setCurrentAttempt(attempt);
setGameComplete(true);
setIsPaused(false);
setRoundComplete(false);

// Save completed game session to Supabase
saveGameSession({
  gameName: 'Focus Flow',
  score: finalScore,
  duration: completedDuration
})
  .then(({ error }) => {
    if (error) {
      console.error('Failed to save game session:', error.message);
    } else {
      console.log('FocusFlow session saved to Supabase!');
    }
  })
  .catch((error) => {
    console.error('Game session error:', error.message);
  });

return;
    }

    startRound(currentRound + 1);
  };

  const endSession = () => {
    setGameStarted(false);
    setGameComplete(false);
    setIsPaused(false);
    setShowEndConfirmation(false);
    setRoundComplete(false);
    setBoard([]);
    setSelectedTiles([]);
    setCurrentRound(0);
    setTimeLeft(30);
    setTotalTimeSpent(0);
    setCurrentAttempt(null);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${String(remainingSeconds).padStart(2, '0')}s`;
  };

  const formatDate = (dateString) => new Date(dateString).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });

  return (
    <main className={`focus-flow-page theme-${theme}`}>
      <header className="focus-flow-header">
        <Link to="/game-arena" className="focus-back-link">← Game Arena</Link>
        <span className="focus-game-label">EMOTICORE · FOCUS FLOW</span>
      </header>

      <section className="focus-game-container">
        {!gameStarted ? (
          <div className="focus-intro">
            <div className="focus-game-icon">🎯</div>
            <p className="focus-eyebrow">ATTENTION TRAINING</p>
            <h1>Focus Flow</h1>
            <p>Test your concentration by finding matching symbols. Stay alert as the target changes in every round.</p>
            <div className="focus-rules">
              <span>5 Rounds</span><span>30 Seconds Each</span><span>16 Tiles Per Round</span>
            </div>
            <div className="focus-scoring-note">Scoring: +10 correct · −2 mistake · Minimum score 0</div>
            <button className="focus-primary-button" onClick={startGame}>Start Game →</button>
          </div>
        ) : gameComplete ? (
          <div className="focus-result">
            <div className="focus-game-icon">🏆</div>
            <p className="focus-eyebrow">GAME COMPLETED</p>
            <h1>Well Done!</h1>
            <p>You completed all five rounds of Focus Flow.</p>

            <div className="focus-score-highlight">
              <span>FINAL SCORE</span>
              <strong>{currentAttempt?.score ?? score}</strong>
              <small>points</small>
            </div>

            <div className="focus-stats">
              <div><strong>{currentAttempt?.correct ?? correct}</strong><span>Correct</span></div>
              <div><strong>{currentAttempt?.mistakes ?? mistakes}</strong><span>Mistakes</span></div>
              <div><strong>{currentAttempt?.accuracy ?? accuracy}%</strong><span>Accuracy</span></div>
            </div>

            <div className="focus-result-highlights">
              <div><span>Session Duration</span><strong>{formatTime(currentAttempt?.duration ?? totalTimeSpent)}</strong></div>
              <div><span>Personal Best</span><strong>{bestScore} pts</strong></div>
            </div>

            <div className="focus-history-section">
              <div className="focus-history-heading">
                <h2>Previous Attempts</h2>
                <span>{attempts.length} saved</span>
              </div>
              {attempts.length === 0 ? (
                <p className="focus-history-empty">Your completed attempts will appear here.</p>
              ) : (
                <div className="focus-history-list">
                  {attempts.map((attempt, index) => (
                    <div className="focus-history-row" key={attempt.id}>
                      <div className="focus-history-info">
                        <strong>{index === 0 ? 'Latest Attempt' : `Attempt ${attempts.length - index}`}</strong>
                        <span>{formatDate(attempt.date)}</span>
                      </div>
                      <div className="focus-history-metrics">
                        <strong>{attempt.score} pts</strong>
                        <span>{attempt.accuracy}% · {formatTime(attempt.duration)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="focus-result-actions">
              <button className="focus-primary-button" onClick={startGame}>Play Again ↻</button>
              <Link to="/game-arena" className="focus-secondary-button">Back to Game Arena</Link>
            </div>
          </div>
        ) : (
          <div className="focus-game-layout">
            <div className="focus-game-main">
              <div className="focus-session-toolbar">
                <div className="focus-progress">
                  <span>ROUND {currentRound + 1} OF 5</span>
                  <span>⏱ {timeLeft}s</span>
                </div>
                <div className="focus-session-controls">
                  <button className="focus-control-button" onClick={() => setIsPaused((previous) => !previous)} disabled={roundComplete}>
                    {isPaused ? '▶ Resume' : 'Ⅱ Pause'}
                  </button>
                  <button className="focus-control-button focus-exit-button" onClick={() => setShowEndConfirmation(true)}>End Session</button>
                </div>
              </div>

              <div className="focus-progress-track">
                <div className="focus-progress-fill" style={{ width: `${((currentRound + 1) / 5) * 100}%` }} />
              </div>

              <div className="focus-instruction">
                <p>FIND ALL</p>
                <div className="focus-target">{target.target}</div>
                <h2>Find all {target.name}</h2>
                <span>Select every matching symbol on the board.</span>
              </div>

              <div className="focus-live-stats">
                <span>✓ {correct} Correct</span><span>✕ {mistakes} Mistakes</span>
              </div>

              <div className={`focus-board ${isPaused ? 'focus-board-paused' : ''}`}>
                {board.map((tile) => (
                  <button
                    key={tile.id}
                    className={`focus-tile ${selectedTiles.includes(tile.id) ? 'selected' : ''}`}
                    onClick={() => handleTileClick(tile)}
                    disabled={isPaused || selectedTiles.includes(tile.id) || roundComplete}
                  >
                    {tile.symbol}
                  </button>
                ))}
              </div>

              {isPaused && !roundComplete && (
                <div className="focus-paused-message">
                  <h2>Game Paused</h2>
                  <p>Your timer is on hold. Resume whenever you're ready.</p>
                  <button className="focus-primary-button" onClick={() => setIsPaused(false)}>Resume Game →</button>
                </div>
              )}

              {roundComplete && (
                <div className="focus-round-message">
                  <h2>{timeLeft > 0 ? 'Round Completed!' : 'Time is Up!'}</h2>
                  <p>{timeLeft > 0 ? 'Great work! Get ready for the next target.' : 'Move on to the next round and keep focusing.'}</p>
                  <button className="focus-primary-button" onClick={nextRound}>
                    {currentRound === 4 ? 'View Results →' : 'Next Round →'}
                  </button>
                </div>
              )}
            </div>

            <aside className="focus-game-sidebar"><EmotionMonitor /></aside>
          </div>
        )}
      </section>

      {showEndConfirmation && (
        <div className="focus-modal-backdrop" role="presentation">
          <div className="focus-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="focus-confirm-title">
            <div className="focus-modal-icon">⚠️</div>
            <h2 id="focus-confirm-title">End this session?</h2>
            <p>Your current progress will not be saved. Are you sure you want to leave this game?</p>
            <div className="focus-modal-actions">
              <button className="focus-control-button" onClick={() => setShowEndConfirmation(false)}>Continue Playing</button>
              <button className="focus-control-button focus-confirm-exit" onClick={endSession}>End Session</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default FocusFlow;
