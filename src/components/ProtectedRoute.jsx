
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import routing utilities, React hooks and Supabase
   client required for authentication-based navigation.
===================================================== */

import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';


/* =====================================================
   2. PROTECTED ROUTE COMPONENT
   -----------------------------------------------------
   Controls access to pages that require user
   authentication.
===================================================== */

export default function ProtectedRoute() {

  /* ---------------------------------------------------
     2.1 AUTHENTICATION STATES
     ---------------------------------------------------
     session: Stores the currently authenticated session.
     loading: Tracks whether the authentication check
              is still in progress.
  --------------------------------------------------- */

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);


  /* ===================================================
     3. CHECK AND MONITOR AUTHENTICATION
     -----------------------------------------------------
     Runs when the ProtectedRoute component mounts.
     Checks the existing session and listens for
     authentication changes.
  =================================================== */

  useEffect(() => {

    // Tracks whether the component is still mounted.
    let mounted = true;


    /* -------------------------------------------------
       3.1 CHECK EXISTING SUPABASE SESSION
       -------------------------------------------------
       Retrieves the current user's existing session.
       Updates the session state and ends loading.
    ------------------------------------------------- */

    supabase.auth.getSession().then(({ data, error }) => {

      if (mounted) {

        // Log any error encountered while retrieving session.
        if (error) {
          console.error('Session error:', error);
        }

        // Store the existing session or null if unavailable.
        setSession(data?.session ?? null);

        // Authentication check is complete.
        setLoading(false);
      }
    });


    /* -------------------------------------------------
       3.2 LISTEN FOR AUTHENTICATION CHANGES
       -------------------------------------------------
       Listens for login, logout and other authentication
       state changes made through Supabase.
    ------------------------------------------------- */

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {

      if (mounted) {

        // Update session whenever authentication changes.
        setSession(session);

        // Finish loading after receiving the auth event.
        setLoading(false);
      }
    });


    /* -------------------------------------------------
       3.3 CLEANUP FUNCTION
       -------------------------------------------------
       Runs when the component unmounts.
       Prevents unnecessary state updates and removes
       the Supabase authentication listener.
    ------------------------------------------------- */

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };

  }, []);


  /* ===================================================
     4. HANDLE AUTHENTICATION LOADING
     -----------------------------------------------------
     Waits until the initial authentication check
     is complete before deciding which page to render.
  =================================================== */

  if (loading) {
    return null;
  }


  /* ===================================================
     5. PROTECT APPLICATION ROUTES
     -----------------------------------------------------
     If a valid session exists:
       Render the requested protected page through Outlet.

     If no session exists:
       Redirect the user to the authentication page.
  =================================================== */

  return session
    ? <Outlet />
    : <Navigate to="/auth" replace />;
}
