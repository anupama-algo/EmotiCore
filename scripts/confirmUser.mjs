import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const userId = "06d3569b-3a1d-489f-8e58-93fbcd8d95f3";

const { data, error } = await supabase.auth.admin.updateUserById(
  userId,
  { email_confirm: true }
);

if (error) {
  console.error("Confirmation failed:", error.message);
} else {
  console.log("Email confirmed successfully:", data.user.email);
}