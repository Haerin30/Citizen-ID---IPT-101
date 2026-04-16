import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import db from '../data/db.json'
import { getSupabase } from '../lib/supabase'
import {
  Calendar, FileText, Pill, Syringe,
  AlertCircle, QrCode, ChevronRight,
  Clock, CheckCircle2, XCircle, ArrowRight
} from 'lucide-react'

const quickActions = [
  { label: 'Book', icon: Calendar, path: '/book', color: '#EFF6FF', iconColor: '#2563EB' },
  { label: 'Records', icon: FileText, path: '/records', color: '#F0FDF4', iconColor: '#16A34A' },
  { label: 'Meds', icon: Pill, path: '/meds', color: '#FFF7ED', iconColor: '#EA580C' },
  { label: 'Vaccines', icon: Syringe, path: '/vaccines', color: '#FDF4FF', iconColor: '#9333EA' },
  { label: 'Emergency', icon: AlertCircle, path: '/emergency', color: '#FEF2F2', iconColor: '#DC2626' },
]

function statusBadge(status) {
  const map = {
    confirmed: { bg: '#DCFCE7', color: '#16A34A', label: '● Confirmed' },
    pending: { bg: '#FEF3C7', color: '#D97706', label: '● Pending' },
    cancelled: { bg: '#FEE2E2', color: '#DC2626', label: '● Cancelled' },
  }
  const s = map[status] || map.pending
  return (
    <span style={{ fontSize: 11, fontWeight: 700, background: s.bg, color: s.color, padding: '2px 8px', borderRadius: 999 }}>
      {s.label}
    </span>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('Loading...')
  const [nameLoading, setNameLoading] = useState(true)
  const name = nameLoading ? 'Loading...' : displayName
  const citizenId = user?.user_metadata?.citizen_id || 'PH-1234-5678'

  useEffect(() => {
    let mounted = true

    async function loadDisplayName() {
      setNameLoading(true)
      try {
        const supabase = await getSupabase()
        const { data: { user: authUser } } = await supabase.auth.getUser()

        if (!authUser) {
          if (mounted) {
            setDisplayName(user?.email || 'User')
            setNameLoading(false)
          }
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', authUser.id)
          .single()

        const resolvedName = profile?.full_name || authUser.email || user?.email || 'User'
        if (mounted) setDisplayName(resolvedName)
      } catch {
        if (mounted) setDisplayName(user?.email || 'User')
      } finally {
        if (mounted) setNameLoading(false)
      }
    }

    loadDisplayName()
    return () => { mounted = false }
  }, [user?.id, user?.email])

  const upcomingAppointments = db.appointments.filter(a => a.status !== 'cancelled').slice(0, 2)

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      {/* Hero card */}
      <div className="hero-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700
              }}>
                {name
                  .split(' ')
                  .filter(Boolean)
                  .map(n => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{name}</div>
                <div style={{ fontSize: 11, opacity: 0.75 }}>Citizen</div>
              </div>
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, fontFamily: 'DM Sans, sans-serif', marginTop: 8 }}>{citizenId}</div>
          </div>
          <button onClick={() => navigate('/qr')}
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: '1.5px solid rgba(255,255,255,0.3)',
              borderRadius: 12, padding: '10px 16px',
              color: 'white', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              backdropFilter: 'blur(4px)', transition: 'all 0.2s',
              fontFamily: 'Plus Jakarta Sans, sans-serif'
            }}>
            <QrCode size={22} />
            <span style={{ fontSize: 10, fontWeight: 600 }}>My Health ID</span>
          </button>
        </div>
        <div style={{
          marginTop: 16, padding: '10px 14px',
          background: 'rgba(255,255,255,0.12)', borderRadius: 10,
          display: 'flex', alignItems: 'center', gap: 8,
          position: 'relative', zIndex: 1
        }}>
          <AlertCircle size={16} />
          <span style={{ fontSize: 12, fontWeight: 500 }}>Tap QR for emergency & medical info</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>Quick Actions</h2>
        <div className="home-quick-actions-row" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
          {quickActions.map(({ label, icon: Icon, path, color, iconColor }) => (
            <button key={label} onClick={() => navigate(path)}
              className="home-quick-action-card"
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '16px 20px', borderRadius: 'var(--radius)',
                background: 'var(--surface)', border: '1px solid var(--border)',
                cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0,
                boxShadow: 'var(--shadow-sm)', fontFamily: 'Plus Jakarta Sans, sans-serif'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow-sm)' }}>
              <div style={{ width: 42, height: 42, background: color, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} color={iconColor} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Upcoming Appointments</h2>
          <button onClick={() => navigate('/appointments')}
            style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--primary)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            See All <ArrowRight size={14} />
          </button>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="card" style={{ padding: 24, textAlign: 'center' }}>
            <Calendar size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No upcoming appointments</p>
            <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/book')}>
              Book Now
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcomingAppointments.map(apt => (
              <div key={apt.id} className="card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center', cursor: 'pointer' }}
                onClick={() => navigate('/appointments')}>
                <div style={{
                  background: 'var(--primary-light)', borderRadius: 12, padding: '10px 14px',
                  textAlign: 'center', flexShrink: 0, minWidth: 48
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                    {new Date(apt.date).toLocaleString('en', { month: 'short' })}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1 }}>
                    {new Date(apt.date).getDate()}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {apt.notes}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    {apt.doctor_name} · {apt.hospital}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                      <Clock size={12} /> {apt.time}
                    </div>
                    {statusBadge(apt.status)}
                  </div>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update profile nudge */}
      <div style={{
        background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
        border: '1px solid #A7F3D0', borderRadius: 'var(--radius)',
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#065F46', marginBottom: 2 }}>Update your profile</div>
          <div style={{ fontSize: 12, color: '#047857' }}>Complete your emergency contacts</div>
        </div>
        <button onClick={() => navigate('/profile')}
          style={{ fontSize: 13, fontWeight: 700, color: '#059669', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
          Update →
        </button>
      </div>
    </div>
  )
}
