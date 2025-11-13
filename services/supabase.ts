import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qzbeklyvegdaxmfpiwxs.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6YmVrbHl2ZWdkYXhtZnBpd3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMzY3OTQsImV4cCI6MjA3ODYxMjc5NH0.DHECwXuthY5DL9JEdtZby_7GTldZMKRuqMBIHv3VNH4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
