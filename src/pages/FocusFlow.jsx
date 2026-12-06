
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './FocusFlow.css';
import EmotionMonitor from '../components/EmotionMonitor';

const rounds = [
  { target: '⭐', name: 'stars' },
  { target: '🔵', name: 'blue circles' },
  { target: '🔺', name: 'triangles' },
  { target: '🟣', name: 'purple circles' },
  { target: '⚡', name: 'lightning bolts' }
];

const distractors = ['🌙', '❤️', '🍀', '☀️', '🎈', '💎'];

const createBoard = (target) => {
  const targetCount = 5;
  const tiles = [
    ...Array(targetCount).fill(target),
    ...Array(11).fill(null).map(
      () => distractors[Math.floor(Math.random() * distractors.length)]
    )
  ];

  return tiles.sort(() => Math.random() - 0.5).map((symbol, index) => ({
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

  const target = rounds[currentRound];

  const startRound = (roundIndex) => {
    setCurrentRound(roundIndex);
    setBoard(createBoard(rounds[roundIndex].target));
    setSelectedTiles([]);
    setTimeLeft(30);
    setRoundComplete(false);
  };

  const startGame = () => {
    setCorrect(0);
    setMistakes(0);
    setGameComplete(false);
    setGameStarted(true);
    startRound(0);
  };

  useEffect(() => {
    if (!gameStarted || roundComplete || gameComplete || timeLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [gameStarted, roundComplete, gameComplete, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && gameStarted && !roundComplete) {
      setRoundComplete(true);
    }
  }, [timeLeft, gameStarted, roundComplete]);

  const handleTileClick = (tile) => {
    if (
      selectedTiles.includes(tile.id) ||
      roundComplete ||
      gameComplete
    ) {
      return;
    }

    setSelectedTiles((previous) => [...previous, tile.id]);

    if (tile.isTarget) {
      setCorrect((previous) => previous + 1);

      const foundTargets = board.filter(
        (item) => item.isTarget &&
        (selectedTiles.includes(item.id) || item.id === tile.id)
      ).length;

      if (foundTargets === 5) {
        setRoundComplete(true);
      }
    } else {
      setMistakes((previous) => previous + 1);
    }
  };

  const nextRound = () => {
    if (currentRound === rounds.length - 1) {
      setGameComplete(true);
      return;
    }

    startRound(currentRound + 1);
  };

  const accuracy =
    correct + mistakes === 0
      ? 0
      : Math.round((correct / (correct + mistakes)) * 100);

  return (
    <main className={`focus-flow-page theme-${theme}`}>
      <header className="focus-flow-header">
        <Link to="/game-arena" className="focus-back-link">
          ← Game Arena
        </Link>
        <span className="focus-game-label">EMOTICORE · FOCUS FLOW</span>
      </header>

      <section className="focus-game-container">
        {!gameStarted ? (
          <div className="focus-intro">
            <div className="focus-game-icon">🎯</div>
            <p className="focus-eyebrow">ATTENTION TRAINING</p>
            <h1>Focus Flow</h1>
            <p>
              Test your concentration by finding matching symbols.
              Stay alert as the target changes in every round.
            </p>
            <div className="focus-rules">
              <span>5 Rounds</span>
              <span>30 Seconds Each</span>
              <span>16 Tiles Per Round</span>
            </div>
            <button className="focus-primary-button" onClick={startGame}>
              Start Game →
            </button>
          </div>
        ) : gameComplete ? (
          <div className="focus-result">
            <div className="focus-game-icon">🏆</div>
            <p className="focus-eyebrow">GAME COMPLETED</p>
            <h1>Well Done!</h1>
            <p>You completed all five rounds of Focus Flow.</p>

            <div className="focus-stats">
              <div><strong>{correct}</strong><span>Correct</span></div>
              <div><strong>{mistakes}</strong><span>Mistakes</span></div>
              <div><strong>{accuracy}%</strong><span>Accuracy</span></div>
            </div>

            <button className="focus-primary-button" onClick={startGame}>
              Play Again ↻
            </button>
          </div>

        ) : (
          <div className="focus-game-layout">

            {/* Game Section */}
            <div className="focus-game-main">

              <div className="focus-progress">
                <span>ROUND {currentRound + 1} OF 5</span>
                <span>⏱ {timeLeft}s</span>
              </div>

              <div className="focus-progress-track">
                <div
                  className="focus-progress-fill"
                  style={{ width: `${((currentRound + 1) / 5) * 100}%` }}
                />
              </div>

              <div className="focus-instruction">
                <p>FIND ALL</p>
                <div className="focus-target">{target.target}</div>
                <h2>Find all {target.name}</h2>
                <span>Select every matching symbol on the board.</span>
              </div>

              <div className="focus-live-stats">
                <span>✓ {correct} Correct</span>
                <span>✕ {mistakes} Mistakes</span>
              </div>

              <div className="focus-board">
                {board.map((tile) => (
                  <button
                    key={tile.id}
                    className={`focus-tile ${
                      selectedTiles.includes(tile.id) ? 'selected' : ''
                    }`}
                    onClick={() => handleTileClick(tile)}
                    disabled={selectedTiles.includes(tile.id) || roundComplete}
                  >
                    {tile.symbol}
                  </button>
                ))}
              </div>

              {roundComplete && (
                <div className="focus-round-message">
                  <h2>
                    {timeLeft > 0 ? 'Round Completed!' : 'Time is Up!'}
                  </h2>
                  <p>
                    {timeLeft > 0
                      ? 'Great work! Get ready for the next target.'
                      : 'Move on to the next round and keep focusing.'}
                  </p>
                  <button className="focus-primary-button" onClick={nextRound}>
                    {currentRound === 4 ? 'View Results →' : 'Next Round →'}
                  </button>
                </div>
              )}

            </div>

            {/* Emotion Monitoring Section */}
            <aside className="focus-game-sidebar">
              <EmotionMonitor />
            </aside>

          </div>
        )}

        
      </section>
    </main>
  );
}

export default FocusFlow;
