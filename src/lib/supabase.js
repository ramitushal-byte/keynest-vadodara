import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only the public anon/publishable key belongs in the browser. Never use service_role here.
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
