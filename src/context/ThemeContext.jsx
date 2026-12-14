
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React hooks and functions required for
   managing and sharing the application theme.
===================================================== */

import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';


/* =====================================================
   2. CREATE THEME CONTEXT
   -----------------------------------------------------
   Creates a shared context for accessing theme-related
   information across different components.
===================================================== */

const ThemeContext = createContext();


/* =====================================================
   3. THEME PROVIDER COMPONENT
   -----------------------------------------------------
   Provides theme state and theme-related functionality
   to all components wrapped inside ThemeProvider.
===================================================== */

export function ThemeProvider({ children }) {

  /* ---------------------------------------------------
     3.1 THEME STATE
     ---------------------------------------------------
     Retrieves the previously saved theme from
     localStorage. Uses light theme if no saved value
     is available.
  --------------------------------------------------- */

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('emoticore-theme') || 'light';
  });


  /* ---------------------------------------------------
     3.2 SYNCHRONIZE THEME WITH THE DOCUMENT
     ---------------------------------------------------
     Runs whenever the theme changes.

     - Updates the data-theme attribute on the HTML element.
     - Saves the selected theme in localStorage.
  --------------------------------------------------- */

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('emoticore-theme', theme);
  }, [theme]);


  /* ---------------------------------------------------
     3.3 TOGGLE THEME FUNCTION
     ---------------------------------------------------
     Switches between light and dark themes.
     If the current theme is light, it becomes dark,
     otherwise it becomes light.
  --------------------------------------------------- */

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    );
  }


  /* ---------------------------------------------------
     3.4 CONTEXT PROVIDER
     ---------------------------------------------------
     Makes the current theme and toggleTheme function
     available to all child components.
  --------------------------------------------------- */

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}


/* =====================================================
   4. CUSTOM THEME HOOK
   -----------------------------------------------------
   Allows components to easily access the shared theme
   and toggleTheme function using useTheme().
===================================================== */

export function useTheme() {
  return useContext(ThemeContext);
}
