
// ============================================================
// 1. IMPORTS
// ============================================================

// Shared styling used by Privacy Policy and other legal pages.
import "./LegalPages.css";


// ============================================================
// 2. PRIVACY POLICY COMPONENT
// ============================================================

export default function PrivacyPolicy() {

  return (

    // Main wrapper for the Privacy Policy page.
    <div className="legal-page">


      {/* ======================================================
          3. MAIN CONTENT CONTAINER
      ======================================================= */}

      <main className="legal-content">


        {/* ----------------------------------------------------
            3.1 PAGE BRANDING
        ----------------------------------------------------- */}

        <span className="legal-eyebrow">
          EMOTICORE
        </span>


        {/* ----------------------------------------------------
            3.2 PAGE TITLE
        ----------------------------------------------------- */}

        <h1>
          Privacy <span>Policy</span>
        </h1>


        {/* ----------------------------------------------------
            3.3 LAST UPDATED DATE
        ----------------------------------------------------- */}

        <p className="legal-updated">
          Last updated: December 2026
        </p>


        {/* ====================================================
            4. PRIVACY POLICY SECTIONS
        ===================================================== */}


        {/* ----------------------------------------------------
            4.1 INTRODUCTION
        ----------------------------------------------------- */}

        <section>

          <h2>1. Introduction</h2>

          <p>
            EmotiCore is an emotion-aware gaming platform designed
            to analyse gameplay performance and provide personalised
            insights. This policy explains how information may be
            handled when you use the platform.
          </p>

        </section>


        {/* ----------------------------------------------------
            4.2 INFORMATION WE COLLECT
        ----------------------------------------------------- */}

        <section>

          <h2>2. Information We Collect</h2>

          <p>
            The platform may process gameplay information such as
            scores, accuracy, reaction times and game session activity.
          </p>

        </section>


        {/* ----------------------------------------------------
            4.3 CAMERA AND MICROPHONE
        ----------------------------------------------------- */}

        <section>

          <h2>3. Camera and Microphone</h2>

          <p>
            Camera and microphone features are optional. They will
            require your permission before any access is initiated.
          </p>

        </section>


        {/* ----------------------------------------------------
            4.4 HOW INFORMATION IS USED
        ----------------------------------------------------- */}

        <section>

          <h2>4. How Information Is Used</h2>

          <p>
            Information may be used to evaluate gameplay performance,
            adapt challenges and provide personalised feedback.
          </p>

        </section>


      </main>

    </div>
  );
}
