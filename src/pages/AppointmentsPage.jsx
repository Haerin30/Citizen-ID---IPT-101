import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import db from '../data/db.json'
import { Calendar, Clock, MapPin, Plus, CheckCircle2, XCircle, AlertCircle, ChevronRight } from 'lucide-react'

const STATUS_CONFIG = {
  confirmed: { bg: '#DCFCE7', color: '#16A34A', icon: CheckCircle2, label: 'Confirmed' },
  pending:   { bg: '#FEF3C7', color: '#D97706', icon: AlertCircle,  label: 'Pending'   },
  cancelled: { bg: '#FEE2E2', color: '#DC2626', icon: XCircle,      label: 'Cancelled' },
}

export default function AppointmentsPage() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState(db.appointments)
  const [tab, setTab] = useState('upcoming') // 'upcoming' | 'past'

  const upcoming = appointments.filter(a => a.status !== 'cancelled' && new Date(a.date) >= new Date())
  const past = appointments.filter(a => a.status === 'cancelled' || new Date(a.date) < new Date())

  const cancel = (id) => {
    if (window.confirm('Cancel this appointment?')) {
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a))
    }
  }

  const list = tab === 'upcoming' ? upcoming : past

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Appointments</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{upcoming.length} upcoming</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/book')}>
          <Plus size={15} /> Book New
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: 4, marginBottom: 20, width: 'fit-content' }}>
        {[['upcoming', 'Upcoming'], ['past', 'Past']].map(([val, label]) => (
          <button key={val} onClick={() => setTab(val)}
            style={{
              padding: '8px 20px', borderRadius: 'calc(var(--radius-sm) - 2px)',
              border: 'none', cursor: 'pointer',
              background: tab === val ? 'white' : 'transparent',
              color: tab === val ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 600, fontSize: 13,
              boxShadow: tab === val ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.2s', fontFamily: 'Plus Jakarta Sans, sans-serif'
            }}>
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <Calendar size={40} color="var(--text-muted)" style={{ marginBottom: 12 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>
            {tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
          </p>
          {tab === 'upcoming' && (
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/book')}>
              Book an Appointment
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {list.map(apt => {
            const cfg = STATUS_CONFIG[apt.status] || STATUS_CONFIG.pending
            const StatusIcon = cfg.icon
            return (
              <div key={apt.id} className="card" style={{ padding: 18, opacity: apt.status === 'cancelled' ? 0.7 : 1 }}>
                <div style={{ display: 'flex', gap: 14 }}>
                  {/* Date block */}
                  <div style={{
                    background: apt.status === 'cancelled' ? 'var(--bg)' : 'var(--primary-light)',
                    borderRadius: 12, padding: '10px 14px',
                    textAlign: 'center', flexShrink: 0, minWidth: 52
                  }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: apt.status === 'cancelled' ? 'var(--text-muted)' : 'var(--primary)', textTransform: 'uppercase' }}>
                      {new Date(apt.date).toLocaleString('en', { month: 'short' })}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: apt.status === 'cancelled' ? 'var(--text-muted)' : 'var(--primary)', lineHeight: 1.1 }}>
                      {new Date(apt.date).getDate()}
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{apt.notes}</div>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color, padding: '3px 9px', borderRadius: 999, flexShrink: 0 }}>
                        <StatusIcon size={10} /> {cfg.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                      {apt.doctor_name}
                    </div>
                    <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} />{apt.time}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} />{apt.hospital}</span>
                    </div>
                  </div>
                </div>

                {apt.status !== 'cancelled' && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                    <button className="btn btn-sm btn-secondary"
                      onClick={() => alert(`Reschedule request sent for appointment with ${apt.doctor_name}`)}>
                      Reschedule
                    </button>
                    <button className="btn btn-sm btn-outline"
                      onClick={() => alert(`Reminder set for ${apt.date} at ${apt.time}`)}>
                      Set Reminder
                    </button>
                    <button className="btn btn-sm btn-danger" style={{ marginLeft: 'auto' }}
                      onClick={() => cancel(apt.id)}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
