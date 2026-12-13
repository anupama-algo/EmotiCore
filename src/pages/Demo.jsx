import "./Demo.css";
import { useTheme } from "../context/ThemeContext";
import { useCallback, useEffect, useRef, useState } from "react";
import ThemeToggle from "../components/ThemeToggle";
const GRID_SIZE = 20;
const START_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  w: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  s: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  a: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  d: { x: 1, y: 0 },
};

function makeFood(snake) {
  let nextFood;
  do {
    nextFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((part) => part.x === nextFood.x && part.y === nextFood.y));
  return nextFood;
}

function playTone(frequency = 600, duration = 0.1) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional.
  }
}

export default function Demo() {
  const { theme } = useTheme();
  const [gameState, setGameState] = useState("intro");
  const [snake, setSnake] = useState(START_SNAKE);
  const [food, setFood] = useState({ x: 13, y: 10 });
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [speed, setSpeed] = useState(190);
  const [touchStart, setTouchStart] = useState(null);

  const snakeRef = useRef(START_SNAKE);
  const foodRef = useRef({ x: 13, y: 10 });
  const directionRef = useRef({ x: 1, y: 0 });
  const soundRef = useRef(false);
  const stateRef = useRef("intro");

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("emoticoreSnakeBest") || 0);
      if (Number.isFinite(saved)) setBestScore(saved);
    } catch {
      // Local storage may be unavailable; the game still works.
    }
  }, []);

  const cue = useCallback((frequency, duration) => {
    if (soundRef.current) playTone(frequency, duration);
  }, []);

  const startGame = useCallback(() => {
    const initialSnake = [...START_SNAKE];
    const initialFood = makeFood(initialSnake);
    snakeRef.current = initialSnake;
    foodRef.current = initialFood;
    directionRef.current = { x: 1, y: 0 };
    setSnake(initialSnake);
    setFood(initialFood);
    setDirection({ x: 1, y: 0 });
    setScore(0);
    setSpeed(145);
    setGameState("playing");
  }, []);

  const changeDirection = useCallback((nextDirection) => {
    const current = directionRef.current;
    const isReverse =
      nextDirection.x + current.x === 0 &&
      nextDirection.y + current.y === 0;

    if (!isReverse) {
      directionRef.current = nextDirection;
      setDirection(nextDirection);
    }
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      const nextDirection = DIRECTIONS[event.key] || DIRECTIONS[event.key.toLowerCase()];
      if (nextDirection && stateRef.current === "playing") {
        event.preventDefault();
        changeDirection(nextDirection);
      }
      if ((event.key === " " || event.key === "Escape") && stateRef.current === "playing") {
        event.preventDefault();
        setGameState("paused");
      } else if ((event.key === " " || event.key === "Escape") && stateRef.current === "paused") {
        event.preventDefault();
        setGameState("playing");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection]);

  useEffect(() => {
    if (gameState !== "playing") return undefined;

    const timer = window.setInterval(() => {
      const currentSnake = snakeRef.current;
      const currentDirection = directionRef.current;
      const head = {
        x: currentSnake[0].x + currentDirection.x,
        y: currentSnake[0].y + currentDirection.y,
      };

      const hitWall =
        head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;
      const eating = head.x === foodRef.current.x && head.y === foodRef.current.y;
      const bodyToCheck = eating ? currentSnake : currentSnake.slice(0, -1);
      const hitSelf = bodyToCheck.some((part) => part.x === head.x && part.y === head.y);

      if (hitWall || hitSelf) {
        setGameState("over");
        cue(180, 0.25);
        return;
      }

      const nextSnake = [head, ...currentSnake];
      if (!eating) nextSnake.pop();

      snakeRef.current = nextSnake;
      setSnake(nextSnake);

      if (eating) {
        const nextFood = makeFood(nextSnake);
        foodRef.current = nextFood;
        setFood(nextFood);
        setScore((previous) => {
          const nextScore = previous + 10;
          setBestScore((previousBest) => {
            const nextBest = Math.max(previousBest, nextScore);
            try {
              localStorage.setItem("emoticoreSnakeBest", String(nextBest));
            } catch {
              // Best score remains available for this session.
            }
            return nextBest;
          });
          return nextScore;
        });
        setSpeed((previous) => Math.max(130, previous - 1));
        cue(820, 0.09);
      }
    }, speed);

    return () => window.clearInterval(timer);
  }, [gameState, speed, cue]);

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      changeDirection({ x: dx > 0 ? 1 : -1, y: 0 });
    } else {
      changeDirection({ x: 0, y: dy > 0 ? 1 : -1 });
    }
    setTouchStart(null);
  };

  const snakeCells = new Map(snake.map((part, index) => [`${part.x},${part.y}`, index]));
  const foodKey = `${food.x},${food.y}`;

  return (
    <div className={`demo-page ${theme === "light" ? "light-theme" : "dark-theme"}`}>
      <div className="demo-glow glow-one" />
      <div className="demo-glow glow-two" />

      <header className="demo-header">
        <div className="demo-brand"><span>♡</span> EmotiCore</div>
        <div className="demo-header-actions">
          <button
            className="sound-toggle"
            type="button"
            onClick={() => setSoundOn((value) => !value)}
            aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          >
            {soundOn ? "♫ Sound On" : "♫ Sound Off"}
          </button>
          <ThemeToggle />
          <span className="demo-mode">GUEST ARCADE</span>
        </div>
      </header>

      <main className="demo-content snake-content">
        {gameState === "intro" && (
          <section className="snake-intro">
            <span className="demo-eyebrow">✦ A CLASSIC REIMAGINED</span>
            <h1>Back to the <span>Arcade.</span></h1>
            <p className="demo-description">
              The little game that kept us hooked. Guide your snake, collect
              glowing bites, and beat your own high score.
            </p>

            <div className="snake-preview" aria-hidden="true">
              <div className="preview-grid">
                <span className="preview-food">✦</span>
                <span className="preview-segment segment-1" />
                <span className="preview-segment segment-2" />
                <span className="preview-segment segment-3" />
                <span className="preview-segment segment-4" />
              </div>
              <span className="preview-spark spark-one" />
              <span className="preview-spark spark-two" />
            </div>

            <div className="snake-instructions">
              <div><span>01</span><strong>Move</strong><p>Use arrow keys or WASD.</p></div>
              <div><span>02</span><strong>Collect</strong><p>Eat glowing energy orbs.</p></div>
              <div><span>03</span><strong>Survive</strong><p>Don't hit the walls or yourself.</p></div>
            </div>

            <button className="start-challenge" type="button" onClick={startGame}>
              Play Snake <span>→</span>
            </button>
            <p className="demo-note">Classic arcade fun · Guest mode · No signup required</p>
          </section>
        )}

        {(gameState === "playing" || gameState === "paused") && (
          <section className="snake-game">
            <span className="demo-eyebrow">✦ SNAKE ARCADE</span>
            <h1>Keep it <span>growing.</span></h1>

            <div className="snake-stats">
              <div><small>SCORE</small><strong>{score}</strong></div>
              <div><small>BEST</small><strong>{bestScore}</strong></div>
              <div><small>SPEED</small><strong>{speed <= 95 ? "FAST" : speed <= 120 ? "UP" : "NORMAL"}</strong></div>
            </div>

            <div
              className={`snake-board-wrap ${gameState === "paused" ? "is-paused" : ""}`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="snake-board" role="img" aria-label="Snake game board">
                {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
                  const x = index % GRID_SIZE;
                  const y = Math.floor(index / GRID_SIZE);
                  const key = `${x},${y}`;
                  const snakeIndex = snakeCells.get(key);
                  const isSnake = snakeIndex !== undefined;
                  const isHead = snakeIndex === 0;

                  return (
                    <div
                      className={[
                        "snake-cell",
                        isSnake ? "snake-body" : "",
                        isHead ? "snake-head" : "",
                        key === foodKey ? "snake-food" : "",
                      ].filter(Boolean).join(" ")}
                      key={key}
                    >
                      {key === foodKey && <span>✦</span>}
                      {isHead && <i />}
                    </div>
                  );
                })}
              </div>
              {gameState === "paused" && (
                <div className="snake-overlay">
                  <strong>PAUSED</strong>
                  <span>Take a breath. Your snake is waiting.</span>
                  <button type="button" onClick={() => setGameState("playing")}>Resume Game</button>
                </div>
              )}
            </div>

            <div className="snake-controls">
              <button type="button" onClick={() => changeDirection({ x: 0, y: -1 })} aria-label="Move up">↑</button>
              <div>
                <button type="button" onClick={() => changeDirection({ x: -1, y: 0 })} aria-label="Move left">←</button>
                <button type="button" onClick={() => changeDirection({ x: 0, y: 1 })} aria-label="Move down">↓</button>
                <button type="button" onClick={() => changeDirection({ x: 1, y: 0 })} aria-label="Move right">→</button>
              </div>
            </div>

            <div className="snake-game-actions">
              <span>Arrow keys / WASD · Swipe or tap controls on mobile</span>
              <button type="button" onClick={() => setGameState((value) => value === "paused" ? "playing" : "paused")}>
                {gameState === "paused" ? "Resume" : "Ⅱ Pause"}
              </button>
            </div>
          </section>
        )}

        {gameState === "over" && (
          <section className="snake-results">
            <span className="demo-eyebrow">✦ GAME OVER</span>
            <h1>Nice <span>run!</span></h1>
            <p className="demo-description">
              Every run is a new chance to beat your record. Ready for one more?
            </p>

            <div className="snake-final-score">
              <span>YOUR SCORE</span>
              <strong>{score}</strong>
              <small>POINTS</small>
            </div>

            <div className="snake-result-stats">
              <div><small>PERSONAL BEST</small><strong>{bestScore}</strong></div>
              <div><small>ENERGY ORBS</small><strong>{score / 10}</strong></div>
            </div>

            {score > 0 && score === bestScore && (
              <p className="new-record">✦ New personal best! That's your high score.</p>
            )}

            <button className="start-challenge" type="button" onClick={startGame}>
              Play Again <span>↻</span>
            </button>
            <button className="snake-home-button" type="button" onClick={() => setGameState("intro")}>
              Back to intro
            </button>
            <p className="demo-note">Your best score is saved on this device only.</p>
          </section>
        )}
      </main>
    </div>
  );
}
