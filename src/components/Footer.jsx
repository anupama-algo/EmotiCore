
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React Router Link for page navigation and
   the CSS file responsible for footer styling.
===================================================== */

import { Link } from "react-router-dom";
import "./Footer.css";


/* =====================================================
   2. FOOTER COMPONENT
   -----------------------------------------------------
   Displays the common footer section of the EmotiCore
   application, including branding, navigation links,
   social icons and copyright information.
===================================================== */

function Footer() {

  /* ---------------------------------------------------
     2.1 CURRENT YEAR
     ---------------------------------------------------
     Automatically retrieves the current year for
     displaying updated copyright information.
  --------------------------------------------------- */

  const currentYear = new Date().getFullYear();


  /* ===================================================
     3. FOOTER USER INTERFACE
     -----------------------------------------------------
     Contains all footer sections arranged inside
     the main footer container.
  =================================================== */

  return (
    <footer className="footer" id="footer">

      {/* =================================================
         3.1 BRAND SECTION
         -------------------------------------------------
         Displays the EmotiCore logo, brand name and
         application tagline.
      ================================================= */}

      <div className="footer-brand">

        {/* Navigate to the Home page when the brand is clicked */}
        <Link className="brand" to="/">

          {/* EmotiCore heart logo */}
          <span className="brand-logo">♡</span>

          {/* Brand name and tagline */}
          <span className="brand-copy">
            <strong>EmotiCore</strong>

            <small>
              Powered by <b>Emotion.</b> Driven by <b>AI.</b>
            </small>
          </span>

        </Link>
      </div>


      {/* =================================================
         3.2 QUICK NAVIGATION LINKS
         -------------------------------------------------
         Provides shortcuts to important application
         pages such as Home and About.
      ================================================= */}

      <div className="footer-column">

        <h4>Quick Links</h4>

        <Link to="/">Home</Link>
        <Link to="/about">About</Link>

      </div>


      {/* =================================================
         3.3 RESOURCE LINKS
         -------------------------------------------------
         Provides access to the application's legal
         and informational pages.
      ================================================= */}

      <div className="footer-column">

        <h4>Resources</h4>

        <Link to="/privacy-policy">Privacy Policy</Link>
        <Link to="/terms-of-use">Terms of Use</Link>

      </div>


      {/* =================================================
         3.4 SOCIAL MEDIA SECTION
         -------------------------------------------------
         Displays social media icons for Discord,
         Instagram, Twitter/X and Facebook.
      ================================================= */}

      <div className="footer-column">

        <h4>Stay Connected</h4>

        <div className="social-links">

          {/* Discord icon */}
          <span
            className="social-icon"
            title="Discord"
            aria-label="Discord"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.7 5.3A19.3 19.3 0 0 0 15 3.8l-.6 1.2a17.8 17.8 0 0 0-4.8 0L9 3.8a19.3 19.3 0 0 0-4.7 1.5C1.3 9.7.5 14 .9 18.2a19 19 0 0 0 5.8 2.9l1.2-2a12 12 0 0 1-1.9-.9l.5-.4a13.7 13.7 0 0 0 11 0l.5.4a12 12 0 0 1-1.9.9l1.2 2a19 19 0 0 0 5.8-2.9c.5-4.9-.8-9.1-3.4-12.9ZM8.7 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/>
            </svg>
          </span>


          {/* Instagram icon */}
          <span
            className="social-icon"
            title="Instagram"
            aria-label="Instagram"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5"/>
              <circle cx="12" cy="12" r="4"/>
              <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none"/>
            </svg>
          </span>


          {/* Twitter / X icon */}
          <span
            className="social-icon"
            title="Twitter / X"
            aria-label="Twitter"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.4L5.4 22H2.2l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.2 3.9H5.4L17.8 20Z"/>
            </svg>
          </span>


          {/* Facebook icon */}
          <span
            className="social-icon"
            title="Facebook"
            aria-label="Facebook"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13.5 22v-9h3l.5-3.5h-3.5V7.3c0-1 .3-1.7 1.8-1.7h1.9V2.5c-.3 0-1.5-.1-2.9-.1-2.9 0-4.8 1.8-4.8 5V9.5H6.3V13h3.2v9h4Z"/>
            </svg>
          </span>

        </div>
      </div>


      {/* =================================================
         3.5 COPYRIGHT AND TEAM CREDIT
         -------------------------------------------------
         Displays the current year, copyright notice
         and the team responsible for creating EmotiCore.
      ================================================= */}

      <div className="copyright">

        <span>
          © {currentYear} EmotiCore. All rights reserved.
        </span>

        <span>
          Crafted with ❤️ by Team Emotion Raiders
        </span>

      </div>

    </footer>
  );
}


/* =====================================================
   4. EXPORT COMPONENT
   -----------------------------------------------------
   Makes Footer available for reuse in App.jsx
   and other components.
===================================================== */

export default Footer;
