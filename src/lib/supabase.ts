import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uetyyyaqafkulihhbdeb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVldHl5eWFxYWZrdWxpaGhiZGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NTcwODYsImV4cCI6MjA3OTIzMzA4Nn0.FK8xVQt0gd9W0vidU8fwlEpDXTrjc4JavFy4zYAsj5A';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
