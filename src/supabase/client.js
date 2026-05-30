import { createClient } from '@supabase/supabase-js';

// Replace with your Supabase project URL & anon key
const supabaseUrl = 'https://uulsafyrloihlzpextly.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1bHNhZnlybG9paGx6cGV4dGx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNjAxMDcsImV4cCI6MjA5NDgzNjEwN30.wBriYSCIVkfp9M2Gi9LhABcDu4RBAf5vttkrNkj8Ux0';

export const supabase = createClient(supabaseUrl, supabaseKey);
