import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import db from '../data/db.json'
import QRCode from 'qrcode'
import { RefreshCw, Shield, Download, Share2, CheckCircle2, AlertTriangle } from 'lucide-react'

const REQUEST_KEY = 'ehealth_access_request'
const RESPONSE_KEY = 'ehealth_access_response'

export default function QRPage() {
  const { user } = useAuth()
  const [qrData, setQrData] = useState(null)
  const [qrImage, setQrImage] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatedAt, setGeneratedAt] = useState(null)
  const [expiresIn, setExpiresIn] = useState(300) // 5 min
  const [accessRequest, setAccessRequest] = useState(null)
  const timerRef = useRef(null)

  const name = user?.user_metadata?.full_name || db.user.name
  const citizenId = user?.user_metadata?.citizen_id || db.user.id

  const generateNewQR = async () => {
    setLoading(true)
    clearInterval(timerRef.current)

    await new Promise(r => setTimeout(r, 800))

    // Generate unique token with timestamp
    const token = `EHEALTH:${citizenId}:${Date.now()}:${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    setQrData(token)
    const imageUrl = await QRCode.toDataURL(token, { width: 220, margin: 2 })
    setQrImage(imageUrl)
    setGeneratedAt(new Date())
    setExpiresIn(300)
    setLoading(false)

    // Countdown timer
    timerRef.current = setInterval(() => {
      setExpiresIn(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  useEffect(() => {
    generateNewQR()
    return () => clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    const checkRequest = () => {
      const raw = localStorage.getItem(REQUEST_KEY)
      if (!raw) return
      try {
        const parsed = JSON.parse(raw)
        const isFresh = Date.now() - parsed.requestedAt < 5 * 60 * 1000
        if (isFresh) setAccessRequest(parsed)
      } catch {
        // ignore malformed payload
      }
    }

    checkRequest()
    const interval = setInterval(checkRequest, 1000)
    window.addEventListener('storage', checkRequest)
    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', checkRequest)
    }
  }, [])

  const respondToRequest = (status) => {
    if (!accessRequest?.requestId) return
    localStorage.setItem(RESPONSE_KEY, JSON.stringify({ requestId: accessRequest.requestId, status }))
    localStorage.removeItem(REQUEST_KEY)
    setAccessRequest(null)
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const isExpired = expiresIn === 0
  const progressPct = (expiresIn / 300) * 100

  return (
    <div style={{ animation: 'fadeIn 0.4s ease', maxWidth: 480, margin: '0 auto' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>My Health ID</h1>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
        Show this QR to any verified healthcare provider
      </p>

      {/* Health ID Card */}
      <div style={{
        background: 'var(--gradient)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        marginBottom: 20,
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(37,99,235,0.35)'
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 150, height: 150, background: 'rgba(255,255,255,0.06)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -40, left: 30, width: 120, height: 120, background: 'rgba(255,255,255,0.04)', borderRadius: '50%' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, position: 'relative', zIndex: 1 }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: 8 }}>
            <Shield size={18} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.02em' }}>OFFICIAL CITIZEN ID</span>
          <span style={{ marginLeft: 'auto', fontSize: 11, background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 999, fontWeight: 600 }}>
            🇵🇭 Philippines
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, position: 'relative', zIndex: 1 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 800, border: '2px solid rgba(255,255,255,0.4)'
          }}>
            {name.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 2 }}>{name}</div>
            <div style={{ fontSize: 12, opacity: 0.8, fontFamily: 'DM Sans, sans-serif' }}>ID: {citizenId}</div>
          </div>
        </div>

        {/* QR Code area */}
        <div style={{
          background: 'white', borderRadius: 16, padding: 16,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          position: 'relative', zIndex: 1
        }}>
          {loading ? (
            <div style={{ width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 36, height: 36, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            </div>
          ) : isExpired ? (
            <div style={{ width: 200, height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <AlertTriangle size={40} color="var(--warning)" />
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>QR Code Expired</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Generate a new one below</div>
            </div>
          ) : qrData ? (
            <img src={qrImage} alt="Health ID QR Code" style={{ width: 200, height: 200 }} />
          ) : null}

          {/* Timer */}
          {!loading && !isExpired && (
            <div style={{ width: '100%', marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Expires in</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: expiresIn < 60 ? 'var(--danger)' : 'var(--primary)' }}>
                  {formatTime(expiresIn)}
                </span>
              </div>
              <div style={{ height: 4, background: 'var(--border)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${progressPct}%`,
                  background: expiresIn < 60 ? 'var(--danger)' : 'var(--gradient)',
                  borderRadius: 999,
                  transition: 'width 1s linear, background 0.3s'
                }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button className="btn btn-primary btn-full" onClick={generateNewQR} disabled={loading}>
          <RefreshCw size={16} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
          {loading ? 'Generating...' : 'Generate New QR'}
        </button>
        <button className="btn btn-outline" onClick={() => alert('QR downloaded to device')}>
          <Download size={16} />
        </button>
        <button className="btn btn-outline" onClick={() => navigator.share ? navigator.share({ title: 'My Health ID', text: citizenId }) : alert('Share: Copy this ID: ' + citizenId)}>
          <Share2 size={16} />
        </button>
      </div>

      {/* Info */}
      <div style={{ background: 'var(--primary-light)', border: '1px solid #BFDBFE', borderRadius: 12, padding: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <CheckCircle2 size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginBottom: 3 }}>Your data is encrypted</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            You will be asked for permission before any doctor can view your full records. QR codes expire every 5 minutes for security.
          </div>
        </div>
      </div>

      {/* Permission info */}
      {generatedAt && (
        <div style={{ marginTop: 16, padding: 14, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>WHAT DOCTORS CAN SEE</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {['Basic Profile & Emergency Contact', 'Medical History & Allergies', 'Financial & Insurance Data (requires extra permission)'].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                <CheckCircle2 size={14} color={i < 2 ? '#16A34A' : 'var(--text-muted)'} />
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {accessRequest && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 'min(92vw, 460px)', padding: 20 }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Access Request</div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
              <strong>{accessRequest.doctorName}</strong> from {accessRequest.doctorHospital} is requesting access to your records.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => respondToRequest('denied')}>Deny</button>
              <button className="btn btn-primary" onClick={() => respondToRequest('approved')}>Allow</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
