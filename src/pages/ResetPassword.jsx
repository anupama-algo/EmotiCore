
// ============================================
// 1. IMPORTS
// ============================================

// React hook for managing component state.
import { useState } from 'react';

// Used to navigate to another route after password reset.
import { useNavigate } from 'react-router-dom';

// Supabase client for authentication and password updates.
import { supabase } from '../lib/supabaseClient';


// ============================================
// 2. RESET PASSWORD COMPONENT
// ============================================

function ResetPassword() {

  // Navigation function from React Router.
  const navigate = useNavigate();


  // ==========================================
  // 3. COMPONENT STATES
  // ==========================================

  // Stores the new password entered by the user.
  const [password, setPassword] = useState('');

  // Stores the confirmation password.
  const [confirmPassword, setConfirmPassword] = useState('');

  // Displays validation, success, or error messages.
  const [message, setMessage] = useState('');

  // Tracks whether the password update is in progress.
  const [loading, setLoading] = useState(false);


  // ==========================================
  // 4. HANDLE PASSWORD RESET
  // ==========================================

  const handleReset = async (event) => {

    // Prevents the browser's default form submission.
    event.preventDefault();

    // Clears any previously displayed message.
    setMessage('');


    // ------------------------------------------
    // Step 1: Validate password length
    // ------------------------------------------

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }


    // ------------------------------------------
    // Step 2: Check password confirmation
    // ------------------------------------------

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }


    // Show loading state while updating the password.
    setLoading(true);


    // ------------------------------------------
    // Step 3: Verify the Supabase session
    // ------------------------------------------

    try {

      // Checks whether a valid authentication session exists.
      // This session is generally established through the password
      // recovery link sent to the user's email.
      const {
        data: { session },
        error: sessionError
      } = await supabase.auth.getSession();


      // Stop the process if the session is missing or invalid.
      if (sessionError || !session) {
        throw new Error(
          'Reset link is invalid or expired. Request a new link.'
        );
      }


      // ------------------------------------------
      // Step 4: Update the user's password
      // ------------------------------------------

      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      // If Supabase returns an error, send it to the catch block.
      if (error) throw error;


      // ------------------------------------------
      // Step 5: Show success message and sign out
      // ------------------------------------------

      setMessage(
        'Password updated successfully! Redirecting to login...'
      );

      // Signs out the user after successfully updating the password.
      await supabase.auth.signOut();


      // Redirects the user to the login page after 1.5 seconds.
      setTimeout(
        () => navigate('/auth', { replace: true }),
        1500
      );

    } catch (error) {

      // Displays the error returned by Supabase or our validation.
      setMessage(error.message || 'Unable to reset password.');

    } finally {

      // Runs whether the operation succeeds or fails.
      // Resets the loading state.
      setLoading(false);
    }
  };


  // ==========================================
  // 5. RESET PASSWORD UI
  // ==========================================

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
      }}
    >

      {/* Password reset form */}
      <form
        onSubmit={handleReset}
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '32px',
          borderRadius: '16px',
          background: 'white',
          color: '#171f35'
        }}
      >

        {/* Form heading and description */}
        <h2>Reset Your Password</h2>
        <p>Enter your new password below.</p>


        {/* --------------------------------------
            New Password Input
        -------------------------------------- */}

        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '14px'
          }}
        />


        {/* --------------------------------------
            Confirm Password Input
        -------------------------------------- */}

        <input
          type="password"
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '14px'
          }}
        />


        {/* Displays a message only when one is available */}
        {message && <p>{message}</p>}


        {/* --------------------------------------
            Submit Button
        -------------------------------------- */}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>

      </form>
    </main>
  );
}


// ============================================
// 6. EXPORT COMPONENT
// ============================================

export default ResetPassword;
