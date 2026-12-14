
// Import StrictMode to enable additional checks and warnings during development.
import { StrictMode } from 'react';

// Import createRoot to render the React application into the browser DOM.
import { createRoot } from 'react-dom/client';

// Import global CSS styles used throughout the application.
import './index.css';

// Import the root App component that contains the main application structure.
import App from './App.jsx';

// Find the HTML element with id="root" and mount the React application inside it.
createRoot(document.getElementById('root')).render(
  // StrictMode helps identify potential problems in React components during development.
  <StrictMode>
    {/* Render the main EmotiCore application. */}
    <App />
  </StrictMode>,
);
