import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://xcljqvnjpgfcdvjbenoq.supabase.co';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhjbGpxdm5qcGdmY2R2amJlbm9xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk1NzM1NTcsImV4cCI6MjEwNTE0OTU1N30.f_qvTiLwF1u6bnhFYeRwpUXIx2edY4RZgCggoRHlEXA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export default supabase;
