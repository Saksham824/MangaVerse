import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
// null until you add your keys; used later for login, library and history
export const supabase = url && key ? createClient(url, key) : null
