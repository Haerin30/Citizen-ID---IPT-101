import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import db from '../data/db.json'
import { Camera, QrCode, ShieldCheck, User, XCircle, CheckCircle2, Pill, CalendarDays, ClipboardList } from 'lucide-react'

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
          {(() => {
            const safeUser = user || {}
            const fullName = safeUser.name || 'Unknown'
            const citizenId = safeUser.id || '—'
            const dob = safeUser.dob || '—'
            const age = safeUser.age ?? '—'
            const gender = safeUser.gender || '—'
            const bloodType = safeUser.blood_type || '—'
            const address = safeUser.address || '—'
            const contactNumber = safeUser.contact_number || safeUser.contact || '—'
            const email = safeUser.email || '—'
            const emergencyContact = safeUser.emergency_contact || '—'
            const philhealth = safeUser.philhealth || '—'
            const hmoProvider = safeUser.hmo_provider || safeUser.hmo || '—'
            const planType = safeUser.plan_type || safeUser.plan || '—'
            const memberSince = safeUser.member_since || safeUser.memberSince || '—'

            const initials = (fullName || 'U')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(p => p[0]?.toUpperCase())
              .join('')

            const allergies = Array.isArray(safeUser.allergies) ? safeUser.allergies : []
            const medicalHistory = Array.isArray(db.medical_history)
              ? db.medical_history
              : (Array.isArray(safeUser.medical_history) ? safeUser.medical_history : [])
            const medications = Array.isArray(db.medications)
              ? db.medications
              : (Array.isArray(safeUser.medications) ? safeUser.medications : [])
            const vaccines = Array.isArray(db.vaccinations)
              ? db.vaccinations
              : (Array.isArray(safeUser.vaccines) ? safeUser.vaccines : (Array.isArray(safeUser.vaccinations) ? safeUser.vaccinations : []))
            const appointments = Array.isArray(db.appointments)
              ? db.appointments
              : (Array.isArray(safeUser.appointments) ? safeUser.appointments : [])

            const badge = (label, tone = 'gray') => {
              const tones = {
                green: { bg: '#DCFCE7', fg: '#166534', border: '#BBF7D0' },
                yellow: { bg: '#FEF3C7', fg: '#92400E', border: '#FDE68A' },
                red: { bg: '#FEE2E2', fg: '#991B1B', border: '#FECACA' },
                blue: { bg: '#DBEAFE', fg: '#1D4ED8', border: '#BFDBFE' },
                gray: { bg: 'var(--bg)', fg: 'var(--text-secondary)', border: 'var(--border)' }
              }
              const t = tones[tone] || tones.gray
              return (
                <span style={{ fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: t.bg, color: t.fg, border: `1px solid ${t.border}` }}>
                  {label}
                </span>
              )
            }

            const statusTone = (statusRaw) => {
              const s = String(statusRaw || '').toLowerCase()
              if (s.includes('resolved') || s.includes('normal') || s.includes('completed') || s.includes('approved') || s.includes('confirmed')) return 'green'
              if (s.includes('critical') || s.includes('denied') || s.includes('cancel')) return 'red'
              if (s.includes('ongoing') || s.includes('managed') || s.includes('pending') || s.includes('borderline') || s.includes('elevated')) return 'yellow'
              return 'gray'
            }

            const fmtDate = (v) => {
              if (!v) return '—'
              const d = new Date(v)
              if (Number.isNaN(d.getTime())) return String(v)
              return d.toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })
            }

            const now = new Date()
            const normalizeDateForCompare = (dateStr) => {
              const d = new Date(dateStr)
              if (Number.isNaN(d.getTime())) return null
              const copy = new Date(d)
              copy.setHours(0, 0, 0, 0)
              return copy
            }
            const upcomingAppointments = appointments.filter(a => {
              const d = normalizeDateForCompare(a?.date)
              if (!d) return false
              const today = new Date(now)
              today.setHours(0, 0, 0, 0)
              return d >= today
            })
            const pastAppointments = appointments.filter(a => {
              const d = normalizeDateForCompare(a?.date)
              if (!d) return false
              const today = new Date(now)
              today.setHours(0, 0, 0, 0)
              return d < today
            })

            const revokeAccess = () => {
              localStorage.removeItem(RESPONSE_KEY)
              setRequestStatus('idle')
              setRequestId('')
            }

            const sectionTitle = (Icon, title, subtitle) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color="var(--text-secondary)" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--text-primary)' }}>{title}</div>
                  {subtitle ? <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{subtitle}</div> : null}
                </div>
              </div>
            )

            const kv = (label, value) => (
              <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 12, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>{value ?? '—'}</div>
              </div>
            )

            return (
              <div>
                {/* Sticky header bar */}
                <div style={{
                  position: 'sticky',
                  top: 10,
                  zIndex: 5,
                  marginBottom: 14,
                  background: 'rgba(255,255,255,0.86)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: 12,
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10
                }}>
                  <div style={{ fontWeight: 900, color: 'var(--text-primary)', fontSize: 13, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fullName}
                  </div>
                  <div style={{ marginLeft: 'auto' }} />
                  <button className="btn btn-outline" onClick={revokeAccess} style={{ borderColor: '#FECACA', color: '#991B1B', background: '#FEF2F2' }}>
                    Revoke Access
                  </button>
                </div>

                {/* 1) PATIENT HEADER */}
                <div style={{ marginBottom: 14, padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'linear-gradient(135deg, #ECFDF5, #F0F9FF)' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{
                      width: 54, height: 54, borderRadius: '50%',
                      background: '#DCFCE7',
                      border: '2px solid #BBF7D0',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, fontWeight: 900, color: '#166534',
                      flexShrink: 0
                    }}>
                      {initials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-primary)' }}>{fullName}</div>
                        {badge('Access Granted', 'green')}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        Citizen ID: <strong style={{ color: 'var(--text-primary)' }}>{citizenId}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                        {badge(`Age: ${age}`, 'blue')}
                        {badge(`Gender: ${gender}`, 'gray')}
                        {badge(`Blood: ${bloodType}`, 'gray')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8 }}>
                      <ShieldCheck size={18} color="#16A34A" />
                    </div>
                  </div>
                </div>

                {/* 2) PERSONAL INFORMATION */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(ClipboardList, 'Personal Information', 'Verified details available after consent')}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {kv('Full Name', fullName)}
                    {kv('Date of Birth', fmtDate(dob))}
                    {kv('Age', age)}
                    {kv('Gender', gender)}
                    {kv('Blood Type', bloodType)}
                    {kv('Address', address)}
                    {kv('Contact Number', contactNumber)}
                    {kv('Email', email)}
                    {kv('Emergency Contact', emergencyContact)}
                  </div>
                </div>

                {/* 3) MEDICAL RECORDS / HISTORY */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(ClipboardList, 'Medical Records / History', 'Diagnoses and conditions')}
                  {medicalHistory.length === 0 ? (
                    <div style={{ padding: 14, borderRadius: 12, border: '1px dashed var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}>
                      No records found
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {medicalHistory.map(rec => (
                        <div key={rec?.id || `${rec?.condition || rec?.diagnosis}-${rec?.date || rec?.diagnosed}`} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'white' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-primary)' }}>
                                {rec?.condition || rec?.diagnosis || '—'}
                              </div>
                              <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Date: <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(rec?.diagnosed || rec?.date)}</strong>
                              </div>
                              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Doctor: <strong style={{ color: 'var(--text-primary)' }}>{rec?.doctor || '—'}</strong>
                                {rec?.hospital ? <> · Hospital: <strong style={{ color: 'var(--text-primary)' }}>{rec.hospital}</strong></> : null}
                              </div>
                            </div>
                            {badge(rec?.status || (rec?.resolved ? 'Resolved' : 'Ongoing') || '—', statusTone(rec?.status || (rec?.resolved ? 'Resolved' : 'Ongoing')))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4) CURRENT MEDICATIONS */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(Pill, 'Current Medications', 'Active prescriptions and schedules')}
                  {medications.length === 0 ? (
                    <div style={{ padding: 14, borderRadius: 12, border: '1px dashed var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}>
                      No medications listed
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {medications.map(m => {
                        const isActive = m?.active !== false
                        return (
                          <div key={m?.id || m?.name} style={{
                            padding: 14,
                            borderRadius: 14,
                            border: '1px solid var(--border)',
                            background: 'white',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 12
                          }}>
                            <div style={{
                              width: 40,
                              height: 40,
                              borderRadius: 12,
                              background: 'var(--bg)',
                              border: '1px solid var(--border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}>
                              <Pill size={18} color="var(--primary)" />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-primary)' }}>{m?.name || '—'}</div>
                                {badge(isActive ? 'Ongoing' : 'Ended', isActive ? 'green' : 'gray')}
                              </div>
                              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Frequency: <strong style={{ color: 'var(--text-primary)' }}>{m?.frequency || '—'}</strong>
                              </div>
                              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Prescribing doctor: <strong style={{ color: 'var(--text-primary)' }}>{m?.prescribed_by || m?.doctor || '—'}</strong>
                              </div>
                              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Start date: <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(m?.since || m?.start_date)}</strong> · End date:{' '}
                                <strong style={{ color: 'var(--text-primary)' }}>{isActive ? 'Ongoing' : (fmtDate(m?.end_date) || '—')}</strong>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* 5) ALLERGIES */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(ClipboardList, 'Allergies', 'Known allergy list')}
                  {allergies.length === 0 ? (
                    <div style={{ color: 'var(--text-secondary)', background: 'var(--bg)', border: '1px dashed var(--border)', padding: 14, borderRadius: 12 }}>
                      No known allergies
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {allergies.map((a, idx) => (
                        <span key={`${a}-${idx}`} style={{
                          fontSize: 12,
                          fontWeight: 900,
                          padding: '6px 10px',
                          borderRadius: 999,
                          background: '#FEF2F2',
                          color: '#991B1B',
                          border: '1px solid #FECACA'
                        }}>
                          {a}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 6) VACCINES / IMMUNIZATION RECORDS */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(CheckCircle2, 'Vaccines / Immunization Records', 'Completed vaccinations')}
                  {vaccines.length === 0 ? (
                    <div style={{ padding: 14, borderRadius: 12, border: '1px dashed var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}>
                      No vaccine records found
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {vaccines.map(v => (
                        <div key={v?.id || `${v?.vaccine}-${v?.date}`} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'white' }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <CheckCircle2 size={18} color="#16A34A" style={{ marginTop: 1, flexShrink: 0 }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-primary)' }}>{v?.vaccine || v?.name || '—'}</div>
                                {badge('Completed', 'green')}
                              </div>
                              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Date administered: <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(v?.date || v?.administered_at)}</strong>
                              </div>
                              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Dose: <strong style={{ color: 'var(--text-primary)' }}>{v?.dose || v?.dose_number || '—'}</strong>
                              </div>
                              <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                Administered by: <strong style={{ color: 'var(--text-primary)' }}>{v?.administered_by || '—'}</strong> · Location:{' '}
                                <strong style={{ color: 'var(--text-primary)' }}>{v?.location || v?.facility || '—'}</strong>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 7) APPOINTMENTS */}
                <div className="card" style={{ padding: 16, marginBottom: 14 }}>
                  {sectionTitle(CalendarDays, 'Appointments', 'Upcoming and past visits')}
                  {appointments.length === 0 ? (
                    <div style={{ padding: 14, borderRadius: 12, border: '1px dashed var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}>
                      No appointments found
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase' }}>Upcoming</div>
                        {upcomingAppointments.length === 0 ? (
                          <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg)', border: '1px dashed var(--border)', color: 'var(--text-secondary)' }}>
                            No upcoming appointments
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {upcomingAppointments.map(a => (
                              <div key={a?.id || `${a?.date}-${a?.time}-${a?.doctor_name}`} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'white' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-primary)' }}>{a?.type || a?.purpose || a?.notes || 'Appointment'}</div>
                                    <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                      {fmtDate(a?.date)} · <strong style={{ color: 'var(--text-primary)' }}>{a?.time || '—'}</strong>
                                    </div>
                                    <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                      Doctor: <strong style={{ color: 'var(--text-primary)' }}>{a?.doctor_name || a?.doctor || '—'}</strong> · Hospital:{' '}
                                      <strong style={{ color: 'var(--text-primary)' }}>{a?.hospital || '—'}</strong>
                                    </div>
                                  </div>
                                  {badge(String(a?.status || '—').toUpperCase(), statusTone(a?.status))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase' }}>Past</div>
                        {pastAppointments.length === 0 ? (
                          <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg)', border: '1px dashed var(--border)', color: 'var(--text-secondary)' }}>
                            No past appointments
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {pastAppointments.map(a => (
                              <div key={a?.id || `${a?.date}-${a?.time}-${a?.doctor_name}`} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'white' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text-primary)' }}>{a?.type || a?.purpose || a?.notes || 'Appointment'}</div>
                                    <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                      {fmtDate(a?.date)} · <strong style={{ color: 'var(--text-primary)' }}>{a?.time || '—'}</strong>
                                    </div>
                                    <div style={{ marginTop: 2, fontSize: 12, color: 'var(--text-secondary)' }}>
                                      Doctor: <strong style={{ color: 'var(--text-primary)' }}>{a?.doctor_name || a?.doctor || '—'}</strong> · Hospital:{' '}
                                      <strong style={{ color: 'var(--text-primary)' }}>{a?.hospital || '—'}</strong>
                                    </div>
                                  </div>
                                  {badge(String(a?.status || '—').toUpperCase(), statusTone(a?.status))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* 8) INSURANCE / FINANCIAL */}
                <div className="card" style={{ padding: 16 }}>
                  {sectionTitle(ShieldCheck, 'Insurance / Financial', 'Membership and coverage information')}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {kv('PhilHealth Number', philhealth)}
                    {kv('HMO Provider', hmoProvider)}
                    {kv('Plan Type', planType)}
                    {kv('Member Since', fmtDate(memberSince))}
                  </div>
                </div>
              </div>
            )
          })()}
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
