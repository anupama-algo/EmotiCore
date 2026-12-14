
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React, the custom theme hook and component CSS.
===================================================== */

import React from "react";
import { useTheme } from "../context/ThemeContext";
import "./ThemeToggle.css";


/* =====================================================
   2. THEME TOGGLE COMPONENT
   -----------------------------------------------------
   Displays a button that allows users to switch
   between light mode and dark mode.
===================================================== */

const ThemeToggle = () => {

  /* ---------------------------------------------------
     2.1 ACCESS THEME CONTEXT
     ---------------------------------------------------
     Retrieves:
     - theme: Current active theme (light or dark).
     - toggleTheme: Function to switch the active theme.
  --------------------------------------------------- */

  const { theme, toggleTheme } = useTheme();


  /* ===================================================
     3. THEME TOGGLE BUTTON UI
     ---------------------------------------------------
     Renders the toggle button and changes its CSS class
     according to the currently selected theme.
  =================================================== */

  return (
    <button

      /* Apply different styling based on the active theme */
      className={`emoti-global-theme-toggle ${
        theme === "dark" ? "is-dark" : "is-light"
      }`}

      /* Switch theme when the button is clicked */
      onClick={toggleTheme}

      /* Accessibility label for screen readers */
      aria-label="Toggle theme"

      /* Prevent unintended form submission */
      type="button"
    >

      {/* Moving circular element inside the toggle button */}
      <span className="emoti-toggle-thumb"></span>

      {/* Sun icon representing light mode */}
      <span className="emoti-toggle-sun">☀️</span>

      {/* Moon icon representing dark mode */}
      <span className="emoti-toggle-moon">🌙</span>

    </button>
  );
};


/* =====================================================
   4. EXPORT COMPONENT
   -----------------------------------------------------
   Makes ThemeToggle available for use in other files.
===================================================== */

export default ThemeToggle;
