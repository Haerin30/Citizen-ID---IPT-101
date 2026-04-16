import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { MOCK_MODE } from '../lib/supabase'
import { Mail, ArrowRight, Shield, ChevronLeft, Activity } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  // const { sendOTP, verifyOTP, signInWithPassword } = useAuth()
  const { sendOTP, verifyOTP, signInWithPassword, signUpWithPassword } = useAuth() // Updated auth flow
  const [authMode, setAuthMode] = useState('password') // 'password' | 'otp'
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false) // Updated auth flow
  const [fullName, setFullName] = useState('') // Updated auth flow
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [step, setStep] = useState('contact') // 'contact' | 'otp'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSendOTP = async () => {
    setError('')
    if (!contact.trim()) return setError('Please enter your email.')
    setLoading(true)
    const { error: err } = await sendOTP(contact, 'email')
    setLoading(false)
    if (err) return setError(err.message)
    setSuccess('A 6-digit code has been sent to your email.')
    setStep('otp')
  }

  const handleVerify = async () => {
    const code = otp.join('')
    if (code.length < 6) return setError('Please enter the 6-digit code.')
    setError('')
    setLoading(true)
    const { error: err } = await verifyOTP(contact, code, 'email')
    setLoading(false)
    if (err) return setError(err.message)
    navigate('/')
  }

  const handleOtpChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus()
    }
  }

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus()
    }
  }

  const handlePasswordAuth = async () => {
    setError('')
    if (!contact.trim()) return setError('Please enter your email.')
    if (!password.trim()) return setError('Please enter your password.')

    // setLoading(true)
    // const { error: err } = await signInWithPassword(contact.trim(), password)
    // setLoading(false)
    // if (err) return setError('Incorrect email or password. Please try again.')
    setLoading(true) // Updated auth flow
    const action = isRegister // Updated auth flow
      ? signUpWithPassword(contact.trim(), password, fullName.trim()) // Updated auth flow
      : signInWithPassword(contact.trim(), password) // Updated auth flow
    const { error: err } = await action // Updated auth flow
    setLoading(false) // Updated auth flow
    if (err) {
      if (isRegister) return setError(err.message) // Updated auth flow
      return setError('Incorrect email or password. Please try again.') // Updated auth flow
    }
    if (isRegister) {
      setSuccess('Account created! You can now log in.') // Updated auth flow
      setIsRegister(false) // Updated auth flow
      setPassword('') // Updated auth flow
      return // Updated auth flow
    }
    navigate('/')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F9FF 50%, #ECFDF5 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', top: '-10%', right: '-5%',
        width: '400px', height: '400px',
        background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', left: '-5%',
        width: '350px', height: '350px',
        background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none'
      }} />

      <div style={{ width: '100%', maxWidth: '400px', animation: 'slideUp 0.4s ease' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: 56, height: 56,
            background: 'var(--gradient)',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(37,99,235,0.3)'
          }}>
            <Activity size={28} color="white" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
            E-Health Citizen ID
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Republic of the Philippines
          </p>
        </div>

        <div className="card" style={{ padding: '28px' }}>
          {step === 'contact' ? (
            <>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Sign in</h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                Login using your email and password or request a one-time code.
              </p>

              <div className="input-group" style={{ marginBottom: 16 }}>
                <label>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--text-muted)'
                  }}>
                    <Mail size={16} />
                  </div>
                  <input
                    className="input-field"
                    style={{ paddingLeft: 40 }}
                    type="email"
                    placeholder="you@email.com"
                    value={contact}
                    onChange={e => { setContact(e.target.value); setError('') }}
                    onKeyDown={e => e.key === 'Enter' && (authMode === 'otp' ? handleSendOTP() : handlePasswordAuth())}
                  />
                </div>
              </div>

              {authMode === 'password' && (
                <>
                  {isRegister && (
                    <div className="input-group" style={{ marginBottom: 12 }}>
                      <label>Full Name</label>
                      <input
                        className="input-field"
                        type="text"
                        placeholder="Juan Dela Cruz"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="input-group" style={{ marginBottom: 16 }}>
                    <label>Password</label>
                    <input
                      className="input-field"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError('') }}
                      onKeyDown={e => e.key === 'Enter' && handlePasswordAuth()}
                    />
                  </div>
                </>
              )}

              {error && (
                <p style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 12, padding: '8px 12px', background: '#FEF2F2', borderRadius: 8 }}>
                  {error}
                </p>
              )}
              {success && authMode === 'password' && (
                <p style={{ fontSize: 13, color: '#166534', marginBottom: 12, padding: '8px 12px', background: '#DCFCE7', borderRadius: 8 }}>
                  {success}
                </p>
              )}

              {MOCK_MODE && (
                <div style={{ fontSize: 12, color: '#D97706', background: '#FEF3C7', padding: '8px 12px', borderRadius: 8, marginBottom: 12 }}>
                  🟡 <strong>Mock mode:</strong> Enter any email, OTP will be <strong>123456</strong>
                </div>
              )}

              {authMode === 'otp' ? (
                <button className="btn btn-primary btn-full btn-lg" onClick={handleSendOTP} disabled={loading}>
                  {loading ? <><span className="spinner" />Sending...</> : <>Send OTP <ArrowRight size={16} /></>}
                </button>
              ) : (
                <button className="btn btn-primary btn-full btn-lg" onClick={handlePasswordAuth} disabled={loading}>
                  {loading ? <><span className="spinner" />Please wait...</> : (isRegister ? 'Create Account' : 'Login')}
                </button>
              )}

              {authMode === 'password' ? (
                <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
                  <a
                    href="#"
                    style={{ color: 'var(--primary)', fontWeight: 600 }}
                    onClick={(e) => {
                      e.preventDefault()
                      setAuthMode('otp')
                      setError('')
                      setSuccess('')
                      setStep('contact')
                      setOtp(['', '', '', '', '', ''])
                    }}
                  >
                    Login with OTP instead
                  </a>
                </p>
              ) : (
                <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
                  <a
                    href="#"
                    style={{ color: 'var(--primary)', fontWeight: 600 }}
                    onClick={(e) => {
                      e.preventDefault()
                      setAuthMode('password')
                      setError('')
                      setSuccess('')
                    }}
                  >
                    Back to password login
                  </a>
                </p>
              )}

              <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>OR LOGIN WITH</span>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <button className="btn btn-outline" onClick={() => alert('Biometrics not available in web browser.')}>
                  <Shield size={16} /> Biometrics
                </button>
                <button className="btn btn-outline" onClick={() => alert('Doctor access requires clinic credentials.')}>
                  <Activity size={16} /> Doctor Access
                </button>
              </div>
              <button
                className="btn btn-outline btn-full"
                style={{ marginTop: 12 }}
                onClick={() => navigate('/doctor')}
              >
                <Activity size={16} /> Open Doctor Scanner
              </button>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
                Don't have an account?{' '}
                <a href="#" style={{ color: 'var(--primary)', fontWeight: 600 }}
                  onClick={e => {
                    e.preventDefault()
                    setAuthMode('password') // Updated auth flow
                    setIsRegister(true) // Updated auth flow
                    setError('') // Updated auth flow
                    setSuccess('') // Updated auth flow
                  }}>
                  Register
                </a>
              </p>
            </>
          ) : (
            <>
              <button onClick={() => { setStep('contact'); setOtp(['','','','','','']); setError('') }}
                style={{ display:'flex',alignItems:'center',gap:6,color:'var(--text-secondary)',fontSize:13,fontWeight:600,background:'none',border:'none',cursor:'pointer',marginBottom:20,fontFamily:'inherit' }}>
                <ChevronLeft size={16} /> Back
              </button>

              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{
                  width: 48, height: 48,
                  background: 'var(--primary-light)',
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px'
                }}>
                  <Mail size={22} color="var(--primary)" />
                </div>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Enter OTP</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  We sent a 6-digit code to<br />
                  <strong style={{ color: 'var(--text-primary)' }}>{contact}</strong>
                </p>
                {success && (
                  <p style={{ fontSize: 12, color: '#16A34A', background: '#DCFCE7', padding: '6px 12px', borderRadius: 8, marginTop: 10 }}>
                    ✓ {success}{MOCK_MODE ? <> — use code <strong>123456</strong></> : null}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 20 }}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-${idx}`}
                    type="text" inputMode="numeric" maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(idx, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(idx, e)}
                    style={{
                      width: 44, height: 52,
                      textAlign: 'center',
                      fontSize: 20, fontWeight: 700,
                      border: `2px solid ${digit ? 'var(--primary)' : 'var(--border)'}`,
                      borderRadius: 10,
                      background: digit ? 'var(--primary-light)' : 'white',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit'
                    }}
                  />
                ))}
              </div>

              {error && (
                <p style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 12, padding: '8px 12px', background: '#FEF2F2', borderRadius: 8 }}>
                  {error}
                </p>
              )}

              <button className="btn btn-primary btn-full btn-lg" onClick={handleVerify} disabled={loading}>
                {loading ? <><span className="spinner" />Verifying...</> : 'Verify & Login'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 16 }}>
                Didn't receive a code?{' '}
                <a href="#" style={{ color: 'var(--primary)', fontWeight: 600 }}
                  onClick={e => {
                    e.preventDefault()
                    setStep('contact')
                    setOtp(['', '', '', '', '', ''])
                    setError('')
                  }}>
                  Resend
                </a>
              </p>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>
          Secured by Department of Health (DOH)
        </p>
      </div>
    </div>
  )
}
