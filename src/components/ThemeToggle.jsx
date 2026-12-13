
import React from "react";
import { useTheme } from "../context/ThemeContext";
import "./ThemeToggle.css";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className={`emoti-global-theme-toggle ${
        theme === "dark" ? "is-dark" : "is-light"
      }`}
      onClick={toggleTheme}
      aria-label="Toggle theme"
      type="button"
    >
      <span className="emoti-toggle-thumb"></span>

      <span className="emoti-toggle-sun">☀️</span>
      <span className="emoti-toggle-moon">🌙</span>
    </button>
  );
};

export default ThemeToggle;
