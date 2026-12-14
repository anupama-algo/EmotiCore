
/* ============================================
   1. IMPORTS
============================================ */

// Shared styling for legal pages such as
// Privacy Policy and Terms of Use.
import "./LegalPages.css";


/* ============================================
   2. TERMS OF USE COMPONENT
============================================ */

export default function TermsOfUse() {

  return (
    <div className="legal-page">

      {/* Main container for the legal page content */}
      <main className="legal-content">


        {/* ======================================
            3. PAGE HEADER
        ====================================== */}

        {/* EmotiCore brand name */}
        <span className="legal-eyebrow">
          EMOTICORE
        </span>


        {/* Page title */}
        <h1>
          Terms of <span>Use</span>
        </h1>


        {/* Last updated date */}
        <p className="legal-updated">
          Last updated: December 2026
        </p>


        {/* ======================================
            4. LEGAL CONTENT SECTIONS
        ====================================== */}


        {/* Section 1: Acceptance of Terms */}

        <section>
          <h2>1. Acceptance of Terms</h2>

          <p>
            By accessing or using EmotiCore, you agree to
            follow these Terms of Use. If you do not agree
            with these terms, please do not use the platform.
          </p>
        </section>


        {/* Section 2: Platform Usage */}

        <section>
          <h2>2. Platform Usage</h2>

          <p>
            EmotiCore provides interactive gaming experiences
            and gameplay performance insights. You agree to
            use the platform responsibly and for lawful purposes.
          </p>
        </section>


        {/* Section 3: User Responsibilities */}

        <section>
          <h2>3. User Responsibilities</h2>

          <p>
            Users must not attempt to disrupt platform operations,
            misuse its features, or access information and services
            without proper authorization.
          </p>
        </section>


        {/* Section 4: Gameplay Insights */}

        <section>
          <h2>4. Gameplay Insights</h2>

          <p>
            Scores, reaction times and performance insights are
            intended for informational and entertainment purposes.
            They should not be treated as medical or psychological
            assessments.
          </p>
        </section>


        {/* Section 5: Privacy */}

        <section>
          <h2>5. Privacy</h2>

          <p>
            Your use of EmotiCore is also subject to our
            Privacy Policy, which describes how platform
            information is handled.
          </p>
        </section>


        {/* Section 6: Changes to These Terms */}

        <section>
          <h2>6. Changes to These Terms</h2>

          <p>
            These terms may be updated as EmotiCore evolves.
            Continued use of the platform after updates means
            you accept the revised terms.
          </p>
        </section>


      </main>
    </div>
  );
}
