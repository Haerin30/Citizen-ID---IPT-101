import React, { createContext, useContext, useState, useEffect } from 'react'
import { getSupabase, MOCK_MODE } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for mock session
    const mockUser = localStorage.getItem('ehealth_mock_user')
    if (mockUser) {
      try { setUser(JSON.parse(mockUser)) } catch {}
    }

    if (!MOCK_MODE) {
      getSupabase().then(supabase => {
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (session?.user) setUser(session.user)
          setLoading(false)
        })
        supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user || null)
        })
      })
    } else {
      setLoading(false)
    }
  }, [])

  async function sendOTP(contact, type) {
    if (MOCK_MODE) {
      // Simulate OTP send
      await new Promise(r => setTimeout(r, 1000))
      console.log(`[MOCK] OTP sent to ${contact}: 123456`)
      return { error: null }
    }
    const supabase = await getSupabase()
    if (type === 'email') {
      const { error } = await supabase.auth.signInWithOtp({
        email: contact,
        options: {
          shouldCreateUser: true
        }
      })
      if (error) {
        return { error: { message: 'Failed to send OTP. Please try again.' } }
      }
      return { error }
    } else {
      const { error } = await supabase.auth.signInWithOtp({ phone: contact })
      if (error) {
        return { error: { message: 'Failed to send OTP. Please try again.' } }
      }
      return { error }
    }
  }

  async function verifyOTP(contact, token, type) {
    if (MOCK_MODE) {
      if (token === '123456') {
        const mockUser = {
          id: 'mock-user-001',
          email: type === 'email' ? contact : 'user@ehealth.ph',
          phone: type === 'phone' ? contact : null,
          user_metadata: { full_name: 'Juan Dela Cruz', citizen_id: 'PH-1234-5678' }
        }
        localStorage.setItem('ehealth_mock_user', JSON.stringify(mockUser))
        setUser(mockUser)
        return { error: null }
      }
      return { error: { message: 'Invalid OTP code. Try 123456 in mock mode.' } }
    }
    const supabase = await getSupabase()
    const { data, error } = type === 'email'
      ? await supabase.auth.verifyOtp({
          email: contact,
          token,
          type: 'email'
        })
      : await supabase.auth.verifyOtp({
          phone: contact,
          token,
          type: 'sms'
        })
    if (error) {
      return { error: { message: 'Invalid or expired code. Please request a new one.' } }
    }
    if (data?.user) setUser(data.user)
    return { error }
  }

  async function signInWithPassword(email, password) {
    if (MOCK_MODE) {
      if (!email || !password) return { error: { message: 'Email and password are required.' } }
      const mockUser = {
        id: 'mock-user-001',
        email,
        phone: null,
        user_metadata: { full_name: 'Juan Dela Cruz', citizen_id: 'PH-1234-5678' }
      }
      localStorage.setItem('ehealth_mock_user', JSON.stringify(mockUser))
      setUser(mockUser)
      return { error: null }
    }

    const supabase = await getSupabase()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (data?.user) setUser(data.user)
    return { error }
  }

  async function signUpWithPassword(email, password, fullName = '') {
    if (MOCK_MODE) {
      return signInWithPassword(email, password)
    }

    const supabase = await getSupabase()
    // const { data, error } = await supabase.auth.signUp({
    //   email,
    //   password,
    //   options: {
    //     data: { full_name: fullName || email.split('@')[0] }
    //   }
    // })
    const { data, error } = await supabase.auth.signUp({ // Updated auth flow
      email, // Updated auth flow
      password // Updated auth flow
    }) // Updated auth flow
    if (data?.user) setUser(data.user)
    return { error }
  }

  async function signOut() {
    localStorage.removeItem('ehealth_mock_user')
    setUser(null)
    if (!MOCK_MODE) {
      const supabase = await getSupabase()
      await supabase.auth.signOut()
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, sendOTP, verifyOTP, signInWithPassword, signUpWithPassword, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
