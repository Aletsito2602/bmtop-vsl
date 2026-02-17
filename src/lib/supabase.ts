import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_KEY } = import.meta.env;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
