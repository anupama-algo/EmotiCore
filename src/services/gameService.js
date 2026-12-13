
import { supabase } from "../lib/supabaseClient";

// 1. Save a completed game session
export const saveGameSession = async (gameData) => {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("User is not authenticated.");
  }

  return await supabase
    .from("game_sessions")
    .insert({
      user_id: user.id,
      game_name: gameData.gameName,
      score: gameData.score,
      duration_seconds: gameData.duration,
    })
    .select()
    .single();
};

// 2. Get logged-in user's game sessions
export const getGameSessions = async () => {
  return await supabase
    .from("game_sessions")
    .select("*")
    .order("played_at", { ascending: false });
};

// 3. Get total games played
export const getTotalGamesPlayed = async () => {
  const { count, error } = await supabase
    .from("game_sessions")
    .select("*", { count: "exact", head: true });

  if (error) throw error;

  return count;
};
/*Software Engineering concept: Ye Service Layer hai. React components ko directly SQL/database queries likhne ki zarurat nahi padegi. */