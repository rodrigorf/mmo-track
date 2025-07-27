import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xkhqfnyaoaodtxjpolsy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhraHFmbnlhb2FvZHR4anBvbHN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMxNDE4MTQsImV4cCI6MjA2ODcxNzgxNH0.Cc25jfH56A-tWTfuivN5NTXXezidHuarH3JOnmbU93Y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
