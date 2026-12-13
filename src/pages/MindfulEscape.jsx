import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import EmotionMonitor from '../components/EmotionMonitor';
import './MindfulEscape.css';
import { saveGameSession } from '../services/gameService';
const leafSymbols = ['🍃', '🍂', '🍁', '🌿'];
const HISTORY_KEY = 'emoticoreMindfulAttempts';
const SESSION_DURATION = 30;

function readAttempts() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return date.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  return `${mins}m ${seconds % 60}s`;
}

function MindfulEscape() {
  const { theme } = useTheme();
  const [leaves, setLeaves] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [attempts, setAttempts] = useState(readAttempts);
  const completionSaved = useRef(false);

  const bestScore = attempts.reduce(
    (best, attempt) => Math.max(best, Number(attempt.score) || 0), 0
  );

  const startGame = () => {
    completionSaved.current = false;
    setScore(0);
    setTimeLeft(SESSION_DURATION);
    setLeaves([]);
    setFinished(false);
    setStarted(true);
  };

  // Save one record when a session finishes. History stays in this browser.
 // Save one record when a session finishes
useEffect(() => {
  if (!finished || completionSaved.current) return;
  completionSaved.current = true;

  const completedDuration = SESSION_DURATION - timeLeft;

  const newAttempt = {
    id: `${Date.now()}`,
    score,
    duration: completedDuration,
    date: new Date().toISOString(),
  };

  // Save history locally
  setAttempts((previous) => {
    const updated = [newAttempt, ...previous].slice(0, 10);

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Could not save Mindful Escape history:', error);
    }

    return updated;
  });

  // Save completed session to Supabase
  saveGameSession({
    gameName: 'Mindful Escape',
    score,
    duration: completedDuration,
  })
    .then(({ error }) => {
      if (error) {
        console.error('Mindful Escape save failed:', error.message);
      } else {
        console.log('Mindful Escape session saved to Supabase!');
      }
    })
    .catch((error) => {
      console.error('Mindful Escape session error:', error.message);
    });

}, [finished, score, timeLeft]);

  // Game timer
  useEffect(() => {
    if (!started || finished) return;
    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          setFinished(true);
          setStarted(false);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, finished]);

  // Generate falling leaves
  useEffect(() => {
    if (!started || finished) return;
    const spawner = setInterval(() => {
      const newLeaf = {
        id: Date.now() + Math.random(),
        symbol: leafSymbols[Math.floor(Math.random() * leafSymbols.length)],
        left: Math.random() * 85,
        top: 0,
      };
      setLeaves((previous) => [...previous, newLeaf]);
    }, 900);
    return () => clearInterval(spawner);
  }, [started, finished]);

  // Move leaves downward
  useEffect(() => {
    if (!started || finished) return;
    const falling = setInterval(() => {
      setLeaves((previous) => previous
        .map((leaf) => ({ ...leaf, top: leaf.top + 4 }))
        .filter((leaf) => leaf.top < 100));
    }, 150);
    return () => clearInterval(falling);
  }, [started, finished]);

  const catchLeaf = (id) => {
    setLeaves((previous) => previous.filter((leaf) => leaf.id !== id));
    setScore((previous) => previous + 10);
  };

  return (
    <main className={`mindful-page theme-${theme}`}>
      <header className="mindful-header">
        <Link to="/game-arena" className="mindful-back">← Game Arena</Link>
        <span>EMOTICORE · MINDFUL ESCAPE</span>
      </header>

      <section className="mindful-container">
        {!started && !finished ? (
          <div className="mindful-intro">
            <div className="mindful-icon">🍃</div>
            <p className="mindful-label">RELAXATION GAME</p>
            <h1>Catch the Leaves</h1>
            <p>Take a little break. Catch the falling leaves and enjoy a peaceful moment.</p>
            <button onClick={startGame}>Start Playing →</button>
          </div>
        ) : finished ? (
          <div className="mindful-result">
            <div className="mindful-icon">🌸</div>
            <p className="mindful-label">SESSION COMPLETE</p>
            <h1>Beautifully Done!</h1>
            <p>You collected leaves and took a mindful break.</p>
            <h2>{score} Points</h2>

            <div className="mindful-result-highlights">
              <div className="mindful-result-highlight">
                <span>Session Duration</span>
                <strong>{formatDuration(SESSION_DURATION - timeLeft)}</strong>
              </div>
              <div className="mindful-result-highlight">
                <span>Personal Best</span>
                <strong>{bestScore} pts</strong>
              </div>
            </div>

            <section className="mindful-history">
              <div className="mindful-history-heading">
                <h2>Previous Attempts</h2>
                <span>{attempts.length} saved</span>
              </div>
              {attempts.length === 0 ? (
                <p className="mindful-history-empty">Your completed attempts will appear here.</p>
              ) : (
                <div className="mindful-history-list">
                  {attempts.map((attempt, index) => (
                    <article className="mindful-history-row" key={attempt.id}>
                      <div className="mindful-history-info">
                        <strong>{index === 0 ? 'Latest Attempt' : `Attempt ${attempts.length - index}`}</strong>
                        <span>{formatDate(attempt.date)}</span>
                      </div>
                      <div className="mindful-history-metrics">
                        <strong>{attempt.score} pts</strong>
                        <span>{formatDuration(attempt.duration)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <p className="mindful-history-note">Demo history is saved in this browser only.</p>
            </section>

            <button onClick={startGame}>Play Again ↻</button>
          </div>
        ) : (
          <div className="mindful-game-layout">
            <div className="mindful-game-main">
              <div className="mindful-scorebar">
                <span>Score: {score}</span>
                <span>Time: {timeLeft}s</span>
              </div>
              <div className="mindful-instruction">
                <h2>Catch the falling leaves 🍃</h2>
                <p>Tap a leaf to collect 10 points.</p>
              </div>
              <div className="mindful-game-area">
                {leaves.map((leaf) => (
                  <button
                    key={leaf.id}
                    className="falling-leaf"
                    style={{ left: `${leaf.left}%`, top: `${leaf.top}%` }}
                    onClick={() => catchLeaf(leaf.id)}
                    aria-label={`Catch ${leaf.symbol}`}
                  >
                    {leaf.symbol}
                  </button>
                ))}
              </div>
            </div>
            <aside className="mindful-game-sidebar">
              <EmotionMonitor />
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default MindfulEscape;
