
import { supabase } from "../lib/supabaseClient";

// User Signup
export const signUp = async (email, password, fullName, username) => {
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username: username,
      },
    },
  });
};

// User Login
export const signIn = async (email, password) => {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
};

// User Logout
export const signOut = async () => {
  return await supabase.auth.signOut();
};

// Get Current User
export const getCurrentUser = async () => {
  return await supabase.auth.getUser();
};

// Listen for Authentication Changes
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange(callback);
};

// Send Password Reset Email
export const resetPassword = async (email) => {
  return await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
};
