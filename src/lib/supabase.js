// ============================================================
// SUPABASE SETUP INSTRUCTIONS
// ============================================================
// 1. Go to https://supabase.com and create a FREE project
// 2. Go to Project Settings > API
// 3. Copy your "Project URL" and "anon/public" key
// 4. Replace the values below
// 5. In Supabase Dashboard > Authentication > Providers
//    - Enable "Email" provider (OTP is on by default)
//    - For phone OTP: Enable "Phone" and set up a provider
// ============================================================

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key-here'

// We dynamically import to avoid crashing if keys aren't set yet
let supabaseClient = null

export async function getSupabase() {
  if (supabaseClient) return supabaseClient
  const { createClient } = await import('@supabase/supabase-js')
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  return supabaseClient
}

// ============================================================
// MOCK MODE - set to true to bypass Supabase entirely
// OTP code will always be "123456"
// ============================================================
export const MOCK_MODE = SUPABASE_URL.includes('your-project')

export default { getSupabase, MOCK_MODE }
