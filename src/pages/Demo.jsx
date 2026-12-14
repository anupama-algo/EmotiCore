
// ============================================================
// 1. IMPORTS
// ============================================================

import './Demo.css';

import { useTheme } from '../context/ThemeContext';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import ThemeToggle from '../components/ThemeToggle';


// ============================================================
// 2. GAME CONFIGURATION
// ============================================================

// Number of rows and columns in the Snake game board.
const GRID_SIZE = 20;

// Initial snake position.
// Each object represents one segment using x and y coordinates.
const START_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];


// Keyboard direction mappings.
// Both arrow keys and WASD controls are supported.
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


// ============================================================
// 3. HELPER FUNCTIONS
// ============================================================


// ------------------------------------------------------------
// 3.1 GENERATE FOOD
// ------------------------------------------------------------

// Generate a random food position that does not overlap
// with any existing snake segment.
function makeFood(snake) {

  let nextFood;

  do {
    nextFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

  // Generate another position if food overlaps the snake.
  } while (
    snake.some(
      (part) =>
        part.x === nextFood.x &&
        part.y === nextFood.y
    )
  );

  return nextFood;
}


// ------------------------------------------------------------
// 3.2 PLAY SOUND EFFECT
// ------------------------------------------------------------

// Generate a short sound using the Web Audio API.
// Sound is optional and can be disabled by the player.
function playTone(frequency = 600, duration = 0.1) {

  try {

    // Support standard and WebKit AudioContext.
    const Audio = window.AudioContext || window.webkitAudioContext;

    if (!Audio) return;

    const context = new Audio();

    // Oscillator generates the sound wave.
    const oscillator = context.createOscillator();

    // Gain controls the sound volume.
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    // Set initial volume and gradually reduce it.
    gain.gain.setValueAtTime(
      0.035,
      context.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    // Connect oscillator to volume control and speakers.
    oscillator.connect(gain);
    gain.connect(context.destination);

    // Play the sound for the requested duration.
    oscillator.start();
    oscillator.stop(context.currentTime + duration);

    // Close the audio context after playback.
    oscillator.onended = () => context.close();

  } catch {
    // Sound is optional. The game continues without it.
  }
}


// ============================================================
// 4. MAIN DEMO COMPONENT
// ============================================================

export default function Demo() {

  // Get the currently selected application theme.
  const { theme } = useTheme();


  // ----------------------------------------------------------
  // 4.1 GAME STATE
  // ----------------------------------------------------------

  // Controls the current game screen:
  // intro, playing, paused or over.
  const [gameState, setGameState] = useState("intro");

  // Current snake body coordinates.
  const [snake, setSnake] = useState(START_SNAKE);

  // Current food position.
  const [food, setFood] = useState({
    x: 13,
    y: 10,
  });

  // Current movement direction.
  const [direction, setDirection] = useState({
    x: 1,
    y: 0,
  });

  // Current game score.
  const [score, setScore] = useState(0);

  // Highest score achieved on this device.
  const [bestScore, setBestScore] = useState(0);

  // Controls whether sound effects are enabled.
  const [soundOn, setSoundOn] = useState(false);

  // Time interval between snake movements, in milliseconds.
  // Lower values mean faster movement.
  const [speed, setSpeed] = useState(190);

  // Stores the initial touch position for swipe controls.
  const [touchStart, setTouchStart] = useState(null);


  // ----------------------------------------------------------
  // 4.2 REFS
  // ----------------------------------------------------------

  // Refs provide the latest game values inside event handlers
  // and timer callbacks without waiting for React re-renders.

  const snakeRef = useRef(START_SNAKE);

  const foodRef = useRef({
    x: 13,
    y: 10,
  });

  const directionRef = useRef({
    x: 1,
    y: 0,
  });

  const soundRef = useRef(false);

  const stateRef = useRef("intro");


  // ============================================================
  // 5. SYNCHRONIZE STATE WITH REFS
  // ============================================================


  // ------------------------------------------------------------
  // 5.1 SYNC SOUND SETTING
  // ------------------------------------------------------------

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);


  // ------------------------------------------------------------
  // 5.2 SYNC GAME STATE
  // ------------------------------------------------------------

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);


  // ------------------------------------------------------------
  // 5.3 LOAD SAVED BEST SCORE
  // ------------------------------------------------------------

  useEffect(() => {

    try {

      // Read the previous best score from localStorage.
      const saved = Number(
        localStorage.getItem("emoticoreSnakeBest") || 0
      );

      // Update best score if the stored value is valid.
      if (Number.isFinite(saved)) {
        setBestScore(saved);
      }

    } catch {
      // Local storage may be unavailable;
      // the game still works.
    }

  }, []);


  // ============================================================
  // 6. GAME CONTROL FUNCTIONS
  // ============================================================


  // ------------------------------------------------------------
  // 6.1 PLAY SOUND CUE
  // ------------------------------------------------------------

  // useCallback keeps this function reference stable.
  const cue = useCallback((frequency, duration) => {

    // Play sound only when the sound setting is enabled.
    if (soundRef.current) {
      playTone(frequency, duration);
    }

  }, []);


  // ------------------------------------------------------------
  // 6.2 START OR RESTART GAME
  // ------------------------------------------------------------

  const startGame = useCallback(() => {

    // Create a fresh copy of the starting snake.
    const initialSnake = [...START_SNAKE];

    // Generate a new food position.
    const initialFood = makeFood(initialSnake);


    // Update refs immediately for game-loop access.
    snakeRef.current = initialSnake;
    foodRef.current = initialFood;

    directionRef.current = {
      x: 1,
      y: 0,
    };


    // Update React state for the UI.
    setSnake(initialSnake);
    setFood(initialFood);

    setDirection({
      x: 1,
      y: 0,
    });

    setScore(0);

    // Set initial game speed.
    setSpeed(145);

    // Enter the playing state.
    setGameState("playing");

  }, []);


  // ------------------------------------------------------------
  // 6.3 CHANGE SNAKE DIRECTION
  // ------------------------------------------------------------

  const changeDirection = useCallback((nextDirection) => {

    // Get the current movement direction.
    const current = directionRef.current;

    // Prevent the snake from moving directly backwards.
    // Example: right to left or up to down.
    const isReverse =
      nextDirection.x + current.x === 0 &&
      nextDirection.y + current.y === 0;


    if (!isReverse) {

      // Update the direction ref immediately.
      directionRef.current = nextDirection;

      // Update React state.
      setDirection(nextDirection);
    }

  }, []);


  // ============================================================
  // 7. KEYBOARD CONTROLS
  // ============================================================

  useEffect(() => {

    // Handle keyboard input.
    function handleKeyDown(event) {

      // Find the direction associated with the pressed key.
      // toLowerCase() allows uppercase WASD keys as well.
      const nextDirection =
        DIRECTIONS[event.key] ||
        DIRECTIONS[event.key.toLowerCase()];


      // Change direction only while playing.
      if (
        nextDirection &&
        stateRef.current === "playing"
      ) {
        event.preventDefault();
        changeDirection(nextDirection);
      }


      // Space or Escape pauses the game.
      if (
        (event.key === " " || event.key === "Escape") &&
        stateRef.current === "playing"
      ) {
        event.preventDefault();
        setGameState("paused");

      // Space or Escape resumes a paused game.
      } else if (
        (event.key === " " || event.key === "Escape") &&
        stateRef.current === "paused"
      ) {
        event.preventDefault();
        setGameState("playing");
      }
    }


    // Register the keyboard event listener.
    window.addEventListener("keydown", handleKeyDown);


    // Remove the listener when the effect is cleaned up.
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };

  }, [changeDirection]);


  // ============================================================
  // 8. MAIN SNAKE GAME LOOP
  // ============================================================

  useEffect(() => {

    // Run the movement loop only while playing.
    if (gameState !== "playing") return undefined;


    // Move the snake repeatedly using the current speed.
    const timer = window.setInterval(() => {

      // Get the latest snake and movement direction.
      const currentSnake = snakeRef.current;
      const currentDirection = directionRef.current;


      // Calculate the next head position.
      const head = {
        x: currentSnake[0].x + currentDirection.x,
        y: currentSnake[0].y + currentDirection.y,
      };


      // --------------------------------------------------------
      // 8.1 CHECK COLLISIONS
      // --------------------------------------------------------

      // Check whether the snake moves outside the board.
      const hitWall =
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE;


      // Check whether the snake reaches the food.
      const eating =
        head.x === foodRef.current.x &&
        head.y === foodRef.current.y;


      // If the snake is not eating, its tail moves away.
      // Therefore, the current tail cell is excluded
      // from self-collision checking in that case.
      const bodyToCheck = eating
        ? currentSnake
        : currentSnake.slice(0, -1);


      // Check whether the next head position overlaps
      // with the snake's own body.
      const hitSelf = bodyToCheck.some(
        (part) =>
          part.x === head.x &&
          part.y === head.y
      );


      // --------------------------------------------------------
      // 8.2 HANDLE GAME OVER
      // --------------------------------------------------------

      if (hitWall || hitSelf) {

        setGameState("over");

        // Play the game-over sound.
        cue(180, 0.25);

        return;
      }


      // --------------------------------------------------------
      // 8.3 MOVE THE SNAKE
      // --------------------------------------------------------

      // Add the new head to the beginning of the snake array.
      const nextSnake = [head, ...currentSnake];

      // If no food was eaten, remove the last segment.
      // This keeps the snake length unchanged.
      if (!eating) {
        nextSnake.pop();
      }


      // Update the ref and React state.
      snakeRef.current = nextSnake;
      setSnake(nextSnake);


      // --------------------------------------------------------
      // 8.4 HANDLE FOOD COLLECTION
      // --------------------------------------------------------

      if (eating) {

        // Generate another food position.
        const nextFood = makeFood(nextSnake);

        foodRef.current = nextFood;
        setFood(nextFood);


        // Increase the score by 10 points.
        setScore((previous) => {

          const nextScore = previous + 10;


          // Update the personal best score if necessary.
          setBestScore((previousBest) => {

            const nextBest = Math.max(
              previousBest,
              nextScore
            );


            // Save the updated best score locally.
            try {
              localStorage.setItem(
                "emoticoreSnakeBest",
                String(nextBest)
              );

            } catch {
              // Best score remains available
              // for the current session.
            }

            return nextBest;
          });


          return nextScore;
        });


        // Increase game speed gradually.
        // 130 milliseconds is the minimum interval.
        setSpeed((previous) =>
          Math.max(130, previous - 1)
        );


        // Play the food collection sound.
        cue(820, 0.09);
      }

    }, speed);


    // Stop the game loop when paused, over,
    // speed changes or the component unmounts.
    return () => window.clearInterval(timer);

  }, [gameState, speed, cue]);


  // ============================================================
  // 9. MOBILE TOUCH / SWIPE CONTROLS
  // ============================================================


  // ------------------------------------------------------------
  // 9.1 RECORD TOUCH START POSITION
  // ------------------------------------------------------------

  const handleTouchStart = (event) => {

    // Get the first touch point.
    const touch = event.touches[0];

    // Store its screen coordinates.
    setTouchStart({
      x: touch.clientX,
      y: touch.clientY,
    });

  };


  // ------------------------------------------------------------
  // 9.2 DETECT SWIPE DIRECTION
  // ------------------------------------------------------------

  const handleTouchEnd = (event) => {

    // Ignore if no starting touch position exists.
    if (!touchStart) return;

    // Get the final touch position.
    const touch = event.changedTouches[0];

    // Calculate horizontal and vertical movement.
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;


    // Ignore very small movements.
    if (
      Math.max(Math.abs(dx), Math.abs(dy)) < 18
    ) {
      return;
    }


    // Determine whether the swipe was horizontal or vertical.
    if (Math.abs(dx) > Math.abs(dy)) {

      // Horizontal swipe: left or right.
      changeDirection({
        x: dx > 0 ? 1 : -1,
        y: 0,
      });

    } else {

      // Vertical swipe: up or down.
      changeDirection({
        x: 0,
        y: dy > 0 ? 1 : -1,
      });
    }


    // Clear the stored starting touch position.
    setTouchStart(null);
  };


  // ============================================================
  // 10. DERIVED VALUES FOR GAME BOARD
  // ============================================================

  // Create a Map where each snake coordinate is associated
  // with its segment index.
  //
  // Example:
  // "8,10" -> 0 (head)
  // "7,10" -> 1 (body)
  const snakeCells = new Map(
    snake.map((part, index) => [
      `${part.x},${part.y}`,
      index,
    ])
  );


  // Convert the food coordinates into the same key format.
  const foodKey = `${food.x},${food.y}`;


  // ============================================================
  // 11. JSX - GAME INTERFACE
  // ============================================================

  return (

    // Main page theme changes according to ThemeContext.
    <div
      className={`demo-page ${
        theme === "light" ? "light-theme" : "dark-theme"
      }`}
    >

      {/* ------------------------------------------------------
          11.1 DECORATIVE BACKGROUND GLOW
      ------------------------------------------------------- */}

      <div className="demo-glow glow-one" />
      <div className="demo-glow glow-two" />


      {/* ======================================================
          11.2 HEADER
      ======================================================= */}

      <header className="demo-header">

        <div className="demo-brand">
          <span>♡</span> EmotiCore
        </div>


        <div className="demo-header-actions">

          {/* Sound on/off control */}
          <button
            className="sound-toggle"
            type="button"
            onClick={() => setSoundOn((value) => !value)}
            aria-label={
              soundOn ? "Turn sound off" : "Turn sound on"
            }
          >
            {soundOn ? "♫ Sound On" : "♫ Sound Off"}
          </button>


          {/* Reusable application theme toggle */}
          <ThemeToggle />


          {/* Guest mode indicator */}
          <span className="demo-mode">
            GUEST ARCADE
          </span>

        </div>

      </header>


      {/* ======================================================
          11.3 MAIN CONTENT
      ======================================================= */}

      <main className="demo-content snake-content">


        {/* ----------------------------------------------------
            11.4 INTRO SCREEN
        ----------------------------------------------------- */}

        {gameState === "intro" && (

          <section className="snake-intro">

            <span className="demo-eyebrow">
              ✦ A CLASSIC REIMAGINED
            </span>

            <h1>
              Back to the <span>Arcade.</span>
            </h1>

            <p className="demo-description">
              The little game that kept us hooked. Guide your snake,
              collect glowing bites, and beat your own high score.
            </p>


            {/* Decorative Snake preview */}
            <div
              className="snake-preview"
              aria-hidden="true"
            >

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


            {/* Game instructions */}
            <div className="snake-instructions">

              <div>
                <span>01</span>
                <strong>Move</strong>
                <p>Use arrow keys or WASD.</p>
              </div>

              <div>
                <span>02</span>
                <strong>Collect</strong>
                <p>Eat glowing energy orbs.</p>
              </div>

              <div>
                <span>03</span>
                <strong>Survive</strong>
                <p>Don't hit the walls or yourself.</p>
              </div>

            </div>


            {/* Start the game */}
            <button
              className="start-challenge"
              type="button"
              onClick={startGame}
            >
              Play Snake <span>→</span>
            </button>


            <p className="demo-note">
              Classic arcade fun · Guest mode · No signup required
            </p>

          </section>

        )}


        {/* ====================================================
            11.5 ACTIVE GAME / PAUSED SCREEN
        ===================================================== */}

        {(gameState === "playing" || gameState === "paused") && (

          <section className="snake-game">

            <span className="demo-eyebrow">
              ✦ SNAKE ARCADE
            </span>

            <h1>
              Keep it <span>growing.</span>
            </h1>


            {/* ------------------------------------------------
                11.6 GAME STATISTICS
            ------------------------------------------------- */}

            <div className="snake-stats">

              <div>
                <small>SCORE</small>
                <strong>{score}</strong>
              </div>

              <div>
                <small>BEST</small>
                <strong>{bestScore}</strong>
              </div>

              <div>
                <small>SPEED</small>
                <strong>
                  {speed <= 95
                    ? "FAST"
                    : speed <= 120
                      ? "UP"
                      : "NORMAL"}
                </strong>
              </div>

            </div>


            {/* ------------------------------------------------
                11.7 GAME BOARD
            ------------------------------------------------- */}

            <div
              className={`snake-board-wrap ${
                gameState === "paused" ? "is-paused" : ""
              }`}

              // Mobile swipe event handlers.
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >

              <div
                className="snake-board"
                role="img"
                aria-label="Snake game board"
              >

                {/* Generate all 400 cells of the 20 x 20 grid. */}
                {Array.from(
                  { length: GRID_SIZE * GRID_SIZE },
                  (_, index) => {

                    // Convert the flat array index into
                    // x and y coordinates.
                    const x = index % GRID_SIZE;
                    const y = Math.floor(index / GRID_SIZE);

                    const key = `${x},${y}`;


                    // Find whether this cell belongs to the snake.
                    const snakeIndex = snakeCells.get(key);

                    const isSnake = snakeIndex !== undefined;

                    // Index zero represents the snake head.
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

                        {/* Food symbol */}
                        {key === foodKey && <span>✦</span>}

                        {/* Snake head detail */}
                        {isHead && <i />}

                      </div>

                    );
                  }
                )}

              </div>


              {/* ------------------------------------------------
                  11.8 PAUSE OVERLAY
              ------------------------------------------------- */}

              {gameState === "paused" && (

                <div className="snake-overlay">

                  <strong>PAUSED</strong>

                  <span>
                    Take a breath. Your snake is waiting.
                  </span>

                  <button
                    type="button"
                    onClick={() => setGameState("playing")}
                  >
                    Resume Game
                  </button>

                </div>

              )}

            </div>


            {/* ------------------------------------------------
                11.9 ON-SCREEN DIRECTION CONTROLS
            ------------------------------------------------- */}

            <div className="snake-controls">

              {/* Move up */}
              <button
                type="button"
                onClick={() =>
                  changeDirection({ x: 0, y: -1 })
                }
                aria-label="Move up"
              >
                ↑
              </button>


              <div>

                {/* Move left */}
                <button
                  type="button"
                  onClick={() =>
                    changeDirection({ x: -1, y: 0 })
                  }
                  aria-label="Move left"
                >
                  ←
                </button>


                {/* Move down */}
                <button
                  type="button"
                  onClick={() =>
                    changeDirection({ x: 0, y: 1 })
                  }
                  aria-label="Move down"
                >
                  ↓
                </button>


                {/* Move right */}
                <button
                  type="button"
                  onClick={() =>
                    changeDirection({ x: 1, y: 0 })
                  }
                  aria-label="Move right"
                >
                  →
                </button>

              </div>

            </div>


            {/* ------------------------------------------------
                11.10 GAME ACTIONS
            ------------------------------------------------- */}

            <div className="snake-game-actions">

              <span>
                Arrow keys / WASD · Swipe or tap controls on mobile
              </span>


              {/* Toggle between paused and playing states */}
              <button
                type="button"
                onClick={() =>
                  setGameState((value) =>
                    value === "paused" ? "playing" : "paused"
                  )
                }
              >
                {gameState === "paused"
                  ? "Resume"
                  : "Ⅱ Pause"}
              </button>

            </div>

          </section>

        )}


        {/* ====================================================
            11.11 GAME OVER / RESULT SCREEN
        ===================================================== */}

        {gameState === "over" && (

          <section className="snake-results">

            <span className="demo-eyebrow">
              ✦ GAME OVER
            </span>

            <h1>
              Nice <span>run!</span>
            </h1>

            <p className="demo-description">
              Every run is a new chance to beat your record.
              Ready for one more?
            </p>


            {/* Final score */}
            <div className="snake-final-score">

              <span>YOUR SCORE</span>

              <strong>{score}</strong>

              <small>POINTS</small>

            </div>


            {/* Result statistics */}
            <div className="snake-result-stats">

              <div>
                <small>PERSONAL BEST</small>
                <strong>{bestScore}</strong>
              </div>

              <div>
                <small>ENERGY ORBS</small>
                <strong>{score / 10}</strong>
              </div>

            </div>


            {/* Show message if a new personal best is achieved */}
            {score > 0 && score === bestScore && (

              <p className="new-record">
                ✦ New personal best! That's your high score.
              </p>

            )}


            {/* Start another game */}
            <button
              className="start-challenge"
              type="button"
              onClick={startGame}
            >
              Play Again <span>↻</span>
            </button>


            {/* Return to the intro screen */}
            <button
              className="snake-home-button"
              type="button"
              onClick={() => setGameState("intro")}
            >
              Back to intro
            </button>


            <p className="demo-note">
              Your best score is saved on this device only.
            </p>

          </section>

        )}

      </main>

    </div>
  );
}
