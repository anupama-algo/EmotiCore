
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (event) => {
    event.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error('Reset link is invalid or expired. Request a new link.');
      }

      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      setMessage('Password updated successfully! Redirecting to login...');

      await supabase.auth.signOut();
      setTimeout(() => navigate('/auth', { replace: true }), 1500);

    } catch (error) {
      setMessage(error.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <form onSubmit={handleReset} style={{
        width: '100%',
        maxWidth: '420px',
        padding: '32px',
        borderRadius: '16px',
        background: 'white',
        color: '#171f35'
      }}>
        <h2>Reset Your Password</h2>
        <p>Enter your new password below.</p>

        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: '100%', padding: '12px', marginBottom: '14px' }}
        />

        <input
          type="password"
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          style={{ width: '100%', padding: '12px', marginBottom: '14px' }}
        />

        {message && <p>{message}</p>}

        <button type="submit" disabled={loading} style={{
          width: '100%',
          padding: '12px',
          cursor: 'pointer'
        }}>
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </main>
  );
}

export default ResetPassword;
