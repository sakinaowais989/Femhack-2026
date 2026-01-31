import { createClient } from '@supabase/supabase-js';

// Replace with your Supabase project URL & anon key
const supabaseUrl = 'https://lvvgbjigxihmjmbszxql.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2dmdiamlneGlobWptYnN6eHFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MDI3NjYsImV4cCI6MjA4NTI3ODc2Nn0.4j6V9A41lRtVtJLAgcZZVxFMeHwv2azT4aKE9QDw2aQ';

export const supabase = createClient(supabaseUrl, supabaseKey);
