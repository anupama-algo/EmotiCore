
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import EmotionMonitor from '../components/EmotionMonitor';
import './MindfulEscape.css';

const leafSymbols = ['🍃', '🍂', '🍁', '🌿'];

function MindfulEscape() {
  const { theme } = useTheme();

  const [leaves, setLeaves] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  // Start or restart game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setLeaves([]);
    setFinished(false);
    setStarted(true);
  };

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
        symbol:
          leafSymbols[
            Math.floor(Math.random() * leafSymbols.length)
          ],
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
      setLeaves((previous) =>
        previous
          .map((leaf) => ({
            ...leaf,
            top: leaf.top + 4,
          }))
          .filter((leaf) => leaf.top < 100)
      );
    }, 150);

    return () => clearInterval(falling);
  }, [started, finished]);

  // Catch a leaf
  const catchLeaf = (id) => {
    setLeaves((previous) =>
      previous.filter((leaf) => leaf.id !== id)
    );

    setScore((previous) => previous + 10);
  };

  return (
    <main className={`mindful-page theme-${theme}`}>

      {/* Header */}
      <header className="mindful-header">
        <Link to="/game-arena" className="mindful-back">
          ← Game Arena
        </Link>

        <span>EMOTICORE · MINDFUL ESCAPE</span>
      </header>

      <section className="mindful-container">

        {/* Intro Screen */}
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

            <button onClick={startGame}>
              Start Playing →
            </button>
          </div>

        ) : finished ? (

          /* Result Screen */
          <div className="mindful-result">
            <div className="mindful-icon">🌸</div>

            <p className="mindful-label">
              SESSION COMPLETE
            </p>

            <h1>Beautifully Done!</h1>

            <p>
              You collected leaves and took a mindful break.
            </p>

            <h2>{score} Points</h2>

            <button onClick={startGame}>
              Play Again ↻
            </button>
          </div>

        ) : (

          /* Active Gameplay + Emotion Monitor */
          <div className="mindful-game-layout">

            {/* Game Section */}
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
                    style={{
                      left: `${leaf.left}%`,
                      top: `${leaf.top}%`,
                    }}
                    onClick={() => catchLeaf(leaf.id)}
                  >
                    {leaf.symbol}
                  </button>
                ))}
              </div>

            </div>

            {/* Camera Section */}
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
