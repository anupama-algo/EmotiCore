
import "./Demo.css";
import { useTheme } from "../context/ThemeContext";
import { useEffect, useRef, useState } from "react";


const GAME_DURATION = 60;

function getRandomPosition() {
  return {
    x: Math.floor(Math.random() * 75) + 10,
    y: Math.floor(Math.random() * 65) + 10,
  };
}

export default function Demo() {
  const { theme, toggleTheme } = useTheme();

  const [status, setStatus] = useState("intro");
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [target, setTarget] = useState(getRandomPosition());
  const [reactionTimes, setReactionTimes] = useState([]);

  const targetShownAt = useRef(0);

  // Progressive difficulty
  const elapsedTime = GAME_DURATION - timeLeft;

  const difficultyLevel =
    elapsedTime < 20 ? 1 :
    elapsedTime < 40 ? 2 : 3;

  const difficultyName =
    difficultyLevel === 1 ? "Warm Up" :
    difficultyLevel === 2 ? "Focus Mode" :
    "Reflex Mode";

  const targetSize =
    difficultyLevel === 1 ? 52 :
    difficultyLevel === 2 ? 42 : 34;

  const targetLifetime =
    difficultyLevel === 1 ? 4000 :
    difficultyLevel === 2 ? 3000 : 2000;

  // Main countdown timer
  useEffect(() => {
    if (status !== "playing") return;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          setStatus("finished");
          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status]);

  // Start or restart game
  function startGame() {
    setScore(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(GAME_DURATION);
    setReactionTimes([]);

    setTarget(getRandomPosition());
    targetShownAt.current = performance.now();

    setStatus("playing");
  }

  // Handle successful target click
  function handleTargetClick(event) {
    event.stopPropagation();

    if (status !== "playing") return;

    const reactionTime = Math.round(
      performance.now() - targetShownAt.current
    );

    setScore((previous) => previous + 10);
    setHits((previous) => previous + 1);

    setReactionTimes((previous) => [
      ...previous,
      reactionTime,
    ]);

    setTarget(getRandomPosition());
    targetShownAt.current = performance.now();
  }

  // Handle arena click
  function handleMiss() {
    if (status === "playing") {
      setMisses((previous) => previous + 1);
    }
  }

  // Automatic target movement
  useEffect(() => {
    if (status !== "playing") return;

    const targetTimer = setTimeout(() => {
      setMisses((previous) => previous + 1);
      setTarget(getRandomPosition());
      targetShownAt.current = performance.now();
    }, targetLifetime);

    return () => clearTimeout(targetTimer);
  }, [status, target, targetLifetime]);

  // Results calculations
  const totalAttempts = hits + misses;

  const accuracy =
    totalAttempts === 0
      ? 0
      : Math.round((hits / totalAttempts) * 100);

  const averageReaction =
    reactionTimes.length === 0
      ? 0
      : Math.round(
          reactionTimes.reduce((total, time) => total + time, 0) /
          reactionTimes.length
        );
// Player Performance Insights
const accuracyInsight =
  accuracy >= 70
    ? "Excellent accuracy! You hit most of the targets."
    : accuracy >= 40
    ? "Good attempt! Keep practising to improve accuracy."
    : "Your accuracy can improve with more practice.";

const reactionInsight =
  averageReaction === 0
    ? "Not enough reaction data to analyse."
    : averageReaction < 350
    ? "Fast reactions! You responded quickly to targets."
    : averageReaction < 600
    ? "Steady reactions! Keep working on your response speed."
    : "Your reaction time has room for improvement.";
  return (
    <div className={`demo-page ${theme === "light" ? "light-theme" : "dark-theme"}`}>
      <div className="demo-glow glow-one"></div>
      <div className="demo-glow glow-two"></div>

      <header className="demo-header">
        <div className="demo-brand">
          <span>♡</span> EmotiCore
        </div>

        <div className="demo-header-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title="Toggle theme"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>

          <span className="demo-mode">GUEST DEMO</span>
        </div>
      </header>

      <main className="demo-content">
        {status === "intro" && (
          <>
            <span className="demo-eyebrow">
              ✧ INTRODUCING MINDPULSE
            </span>

            <h1>
              Test Your <span>Reaction.</span>
              <br />
              Enter The Flow.
            </h1>

            <p className="demo-description">
              Challenge your reflexes, test your focus
              and discover how EmotiCore responds
              to your gameplay.
            </p>

            <div className="pulse-visual">
              <div className="pulse-ring ring-one"></div>
              <div className="pulse-ring ring-two"></div>
              <div className="pulse-ring ring-three"></div>
              <div className="pulse-core">M</div>
            </div>

            <div className="demo-instructions">
              <div>
                <span>01</span>
                <p>Watch for glowing targets</p>
              </div>

              <div>
                <span>02</span>
                <p>Click them as quickly as possible</p>
              </div>

              <div>
                <span>03</span>
                <p>Complete the reaction challenge</p>
              </div>
            </div>

            <button
              className="start-challenge"
              onClick={startGame}
            >
              Start Challenge →
            </button>

            <p className="demo-note">
              Guest Mode · 60-second challenge · No signup required
            </p>
          </>
        )}

        {status === "playing" && (
          <>
            <span className="demo-eyebrow">
              ✧ MINDPULSE CHALLENGE
            </span>

            <h1>
              Stay <span>Focused.</span>
            </h1>

            <div className="game-stats">
              <div>
                <small>TIME LEFT</small>
                <strong>{timeLeft}s</strong>
              </div>

              <div>
                <small>LEVEL</small>
                <strong>{difficultyLevel}</strong>
              </div>

              <div>
                <small>SCORE</small>
                <strong>{score}</strong>
              </div>

              <div>
                <small>HITS</small>
                <strong>{hits}</strong>
              </div>

              <div>
                <small>MISSES</small>
                <strong>{misses}</strong>
              </div>
            </div>

            <p className="game-instruction">
              Click the glowing target as quickly as possible!
            </p>

            <p className="difficulty-label">
              CURRENT MODE: {difficultyName}
            </p>

            <div
              className="game-arena"
              onClick={handleMiss}
            >
              <button
                className="game-target"
                style={{
                  left: `${target.x}%`,
                  top: `${target.y}%`,
                  width: `${targetSize}px`,
                  height: `${targetSize}px`,
                  fontSize: `${targetSize / 2}px`,
                }}
                onClick={handleTargetClick}
                aria-label="Hit glowing target"
              >
                ✦
              </button>

              <span className="arena-label">
                MINDPULSE ARENA
              </span>
            </div>

            <p className="demo-note">
              Every successful hit earns 10 points.
              Targets move automatically if you miss them.
            </p>
          </>
        )}

        {status === "finished" && (
          <>
            <span className="demo-eyebrow">
              ✧ CHALLENGE COMPLETED
            </span>

            <h1>
              Your <span>Results.</span>
            </h1>

            <div className="result-score">
              <small>FINAL SCORE</small>
              <strong>{score}</strong>
              <span>POINTS</span>
            </div>

            <div className="result-grid">
              <div>
                <small>ACCURACY</small>
                <strong>{accuracy}%</strong>
              </div>

              <div>
                <small>TOTAL HITS</small>
                <strong>{hits}</strong>
              </div>

              <div>
                <small>MISSES</small>
                <strong>{misses}</strong>
              </div>

              <div>
                <small>AVG REACTION</small>
                <strong>
                  {averageReaction > 0
                    ? `${averageReaction} ms`
                    : "—"}
                </strong>
              </div>
            </div>
            <div className="performance-insights">
  <h2>Player Performance Insights</h2>

  <div className="insight-card">
    <span className="insight-icon">🎯</span>
    <div>
      <h3>Accuracy Analysis</h3>
      <p>{accuracyInsight}</p>
    </div>
  </div>

  <div className="insight-card">
    <span className="insight-icon">⚡</span>
    <div>
      <h3>Reaction Speed</h3>
      <p>{reactionInsight}</p>
    </div>
  </div>
</div>

            <p className="demo-description">
              Great effort! Your gameplay performance
              has been recorded for this demo session.
            </p>

            <button
              className="start-challenge"
              onClick={startGame}
            >
              Play Again →
            </button>

            <p className="demo-note">
              Guest session · Results are not saved to an account.
            </p>
          </>
        )}
      </main>

      {/* Shared Footer */}
      
    </div>
  );
}
