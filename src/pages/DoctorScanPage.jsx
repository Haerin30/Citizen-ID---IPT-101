import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import db from '../data/db.json'
import { Camera, QrCode, ShieldCheck, User, XCircle, CheckCircle2 } from 'lucide-react'

const REQUEST_KEY = 'ehealth_access_request'
const RESPONSE_KEY = 'ehealth_access_response'

export default function DoctorScanPage() {
  const navigate = useNavigate()
  const scannerRef = useRef(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanError, setScanError] = useState('')
  const [decoded, setDecoded] = useState('')
  const [requestId, setRequestId] = useState('')
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [requestStatus, setRequestStatus] = useState('idle')
  const doctor = db.doctors?.[0]

  const startScanner = async () => {
    setScanError('')
    if (isScanning) return
    try {
      const scanner = new Html5Qrcode('doctor-qr-reader')
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 8, qrbox: { width: 230, height: 230 } },
        (decodedText) => {
          setDecoded(decodedText)
          setShowRequestModal(true)
          setIsScanning(false)
          scanner.stop().catch(() => {})
        },
        () => {}
      )
      setIsScanning(true)
    } catch (error) {
      setScanError(error?.message || 'Unable to open camera.')
    }
  }

  const stopScanner = async () => {
    const scanner = scannerRef.current
    if (!scanner) return
    try {
      await scanner.stop()
      await scanner.clear()
    } catch {
      // ignore stop errors
    } finally {
      scannerRef.current = null
      setIsScanning(false)
    }
  }

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      if (!requestId || requestStatus !== 'pending') return
      const raw = localStorage.getItem(RESPONSE_KEY)
      if (!raw) return
      try {
        const parsed = JSON.parse(raw)
        if (parsed.requestId !== requestId) return
        setRequestStatus(parsed.status)
      } catch {
        // ignore malformed response
      }
    }, 800)
    return () => clearInterval(interval)
  }, [requestId, requestStatus])

  const submitRequest = () => {
    const id = `req_${Date.now()}`
    setRequestId(id)
    setRequestStatus('pending')
    localStorage.setItem(
      REQUEST_KEY,
      JSON.stringify({
        requestId: id,
        doctorName: doctor?.name || 'Dr. Abby Lauren Mante',
        doctorHospital: doctor?.hospital || 'Tagbilaran Medical Center',
        scannedPayload: decoded,
        requestedAt: Date.now()
      })
    )
    setShowRequestModal(false)
  }

  const closeModal = () => {
    setShowRequestModal(false)
    setDecoded('')
  }

  const allowAccess = requestStatus === 'approved'
  const user = db.user

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Doctor QR Scanner</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Scan patient eHealth QR and request secure access.</p>
        </div>
        <button className="btn btn-outline" onClick={() => navigate('/login')}>Exit</button>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 14 }}>
        <div id="doctor-qr-reader" style={{ width: '100%', minHeight: 280, borderRadius: 12, overflow: 'hidden', background: '#F8FAFC' }} />
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          {!isScanning ? (
            <button className="btn btn-primary" onClick={startScanner}>
              <Camera size={16} /> Start Camera Scan
            </button>
          ) : (
            <button className="btn btn-outline" onClick={stopScanner}>
              <XCircle size={16} /> Stop Scan
            </button>
          )}
          <button className="btn btn-outline" onClick={() => setDecoded('EHEALTH:PH-1234-5678-9012:demo:ABCD12')}>
            <QrCode size={16} /> Use Demo QR
          </button>
        </div>
        {scanError && <p style={{ color: 'var(--danger)', marginTop: 10, fontSize: 13 }}>{scanError}</p>}
      </div>

      {requestStatus === 'pending' && (
        <div className="card" style={{ padding: 14, marginBottom: 14, border: '1px solid #FDE68A', background: '#FFFBEB' }}>
          Waiting for patient approval...
        </div>
      )}

      {requestStatus === 'denied' && (
        <div className="card" style={{ padding: 14, marginBottom: 14, border: '1px solid #FECACA', background: '#FEF2F2', color: '#991B1B' }}>
          Access denied by patient.
        </div>
      )}

      {allowAccess && (
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <ShieldCheck size={18} color="#16A34A" />
            <strong>Patient access granted</strong>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Patient Name</div>
              <div style={{ fontWeight: 700 }}>{user.name}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Age</div>
              <div style={{ fontWeight: 700 }}>{user.age}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Blood Type</div>
              <div style={{ fontWeight: 700 }}>{user.blood_type}</div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Allergies</div>
              <div style={{ fontWeight: 700 }}>{user.allergies.join(', ')}</div>
            </div>
          </div>
        </div>
      )}

      {showRequestModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 'min(92vw, 460px)', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <User size={18} />
              <strong>Request Patient Access</strong>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              {doctor?.name || 'Dr. Abby Lauren Mante'} is requesting to access patient records.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={closeModal}>Deny</button>
              <button className="btn btn-primary" onClick={submitRequest}>
                <CheckCircle2 size={16} /> Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
