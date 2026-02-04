import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://sxdxywoqhmuqpvezkkwc.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_249Brq8X6DGZjzTTKakBRA_50cU-LmL'

console.log('✅ Conectando a Supabase:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey)