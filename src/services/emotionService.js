
import { supabase } from "../lib/supabaseClient";

// 1. Save emotion log
export const saveEmotionLog = async (emotionData) => {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("User is not authenticated.");
  }

  return await supabase
    .from("emotion_logs")
    .insert({
      user_id: user.id,
      emotion: emotionData.emotion,
      focus_level: emotionData.focusLevel,
      stress_level: emotionData.stressLevel,
      engagement_level: emotionData.engagementLevel,
    })
    .select()
    .single();
};

// 2. Get user's emotion history
export const getEmotionLogs = async () => {
  return await supabase
    .from("emotion_logs")
    .select("*")
    .order("created_at", { ascending: false });
};

// 3. Get latest emotion
export const getLatestEmotion = async () => {
  return await supabase
    .from("emotion_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
};
/*Software Engineering concept: Ye bhi Service Layer ka part hai. Isse emotion-related database operations ek hi file mein organized rahenge. */