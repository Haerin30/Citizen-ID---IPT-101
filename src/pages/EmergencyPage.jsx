import React from 'react'
import db from '../data/db.json'
import { Phone, AlertCircle, Heart, Droplets, User, MapPin } from 'lucide-react'

export default function EmergencyPage() {
  const { user } = db

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Emergency</h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Critical info for first responders</p>
      </div>

      {/* SOS Button */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <button
          onClick={() => {
            if (window.confirm('Call emergency services (911)?')) {
              window.location.href = 'tel:911'
            }
          }}
          style={{
            width: 120, height: 120,
            background: 'radial-gradient(circle, #EF4444, #DC2626)',
            borderRadius: '50%',
            border: '6px solid #FEE2E2',
            cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 4, color: 'white', boxShadow: '0 8px 32px rgba(239,68,68,0.45)',
            transition: 'all 0.2s', fontFamily: 'Plus Jakarta Sans, sans-serif'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
          <Phone size={28} />
          <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.04em' }}>SOS 911</span>
        </button>
      </div>

      {/* Medical Alerts */}
      <div className="card" style={{ padding: 16, marginBottom: 16, border: '2px solid #FECACA' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <AlertCircle size={18} color="#DC2626" />
          <span style={{ fontWeight: 700, fontSize: 15, color: '#DC2626' }}>Medical Alerts</span>
        </div>
        <div style={{ display: 'flex', flex: 'wrap', gap: 8 }}>
          {user.medical_alerts.map(alert => (
            <span key={alert} style={{ background: '#FEF2F2', color: '#DC2626', padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}>
              ⚠ {alert}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Allergies</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {user.allergies.map(a => (
              <span key={a} style={{ background: '#FFF7ED', color: '#EA580C', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Critical Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div className="card" style={{ padding: 16 }}>
          <Droplets size={20} color="#DC2626" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Blood Type</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text-primary)' }}>{user.blood_type}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <Heart size={20} color="#EC4899" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Age</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text-primary)' }}>{user.age} <span style={{ fontSize: 14, fontWeight: 500 }}>yrs</span></div>
        </div>
      </div>

      {/* Emergency contacts */}
      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={16} /> Emergency Contacts
        </div>
        <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{user.emergency_contact.split('(')[0].trim()}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{user.emergency_contact.match(/\(.*\)/)?.[0]?.replace(/[()]/g, '') || ''}</div>
          <button onClick={() => window.location.href = `tel:${user.emergency_contact.match(/\+63[\d\s]+/)?.[0] || ''}`}
            style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, background: 'var(--primary)', color: 'white', padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
            <Phone size={13} /> Call Now
          </button>
        </div>
      </div>

      {/* Nearby hospitals */}
      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPin size={16} /> Nearby Emergency Rooms
        </div>
        {[
          { name: 'Tagbilaran Medical Center', dist: '0.5 km', open: true },
          { name: 'Arca Medical Center', dist: '1.2 km', open: true },
          { name: 'Bohol Prov. Hospital', dist: '2.3 km', open: true },
        ].map(h => (
          <div key={h.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{h.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{h.dist} away · ER Open 24/7</div>
            </div>
            <button onClick={() => alert(`Opening maps to ${h.name}...`)}
              style={{ padding: '6px 12px', background: 'var(--primary-light)', color: 'var(--primary)', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, fontWeight: 600 }}>
              Directions
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
