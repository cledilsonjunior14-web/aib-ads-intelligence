import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://vjzrcwqyfqfzxwzqrzqw.supabase.co'; // Fallback to avoid crashes
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // Fallback

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
