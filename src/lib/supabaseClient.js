
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
/*Is code se humne React frontend aur Supabase backend ke beech connection establish karne ke liye Supabase client configure kiya hai.
Ab hum isi client ke through authentication aur database operations perform kar payenge. */