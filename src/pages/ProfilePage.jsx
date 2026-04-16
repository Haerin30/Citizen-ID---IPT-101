import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import db from '../data/db.json'
import { User, Phone, MapPin, Shield, Bell, LogOut, ChevronRight, Edit3, Save, X } from 'lucide-react'

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: db.user.name,
    address: db.user.address,
    emergency_contact: db.user.emergency_contact,
    philhealth: db.user.philhealth,
  })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setEditing(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const Field = ({ label, value, field, type = 'text' }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
        {label}
      </label>
      {editing ? (
        <input className="input-field"
          type={type}
          value={form[field]}
          onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
        />
      ) : (
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          {form[field] || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontWeight: 400 }}>Not set</span>}
        </div>
      )}
    </div>
  )

  return (
    <div style={{ animation: 'fadeIn 0.4s ease', maxWidth: 600 }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Profile</h1>

      {saved && (
        <div style={{ background: '#DCFCE7', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600, marginBottom: 16, animation: 'fadeIn 0.2s ease' }}>
          ✓ Profile updated successfully
        </div>
      )}

      {/* Avatar + ID */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: 'white',
            boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
          }}>
            {form.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>{form.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{db.user.id}</div>
            <span style={{ fontSize: 11, fontWeight: 700, background: 'var(--primary)', color: 'white', padding: '2px 10px', borderRadius: 999 }}>
              VERIFIED CITIZEN
            </span>
          </div>
          <button className={`btn btn-sm ${editing ? 'btn-danger' : 'btn-outline'}`}
            onClick={() => setEditing(!editing)}>
            {editing ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
          </button>
        </div>
      </div>

      {/* Personal Info */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
          <User size={16} color="var(--primary)" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Personal Information</span>
        </div>
        <Field label="Full Name" field="name" />
        <Field label="Address" field="address" />
        <Field label="PhilHealth ID" field="philhealth" />

        {/* Read-only fields */}
        {[
          { label: 'Date of Birth', value: new Date(db.user.dob).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }) },
          { label: 'Blood Type', value: db.user.blood_type },
          { label: 'Age', value: `${db.user.age} years old` },
        ].map(({ label, value }) => (
          <div key={label} style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
              {label}
            </label>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              {value}
            </div>
          </div>
        ))}

        {editing && (
          <button className="btn btn-primary btn-full" style={{ marginTop: 8 }} onClick={handleSave}>
            <Save size={15} /> Save Changes
          </button>
        )}
      </div>

      {/* Emergency Contact */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
          <Phone size={16} color="var(--danger)" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Emergency Contact</span>
        </div>
        <Field label="Contact Name & Number" field="emergency_contact" />
        {editing && (
          <button className="btn btn-primary btn-full" style={{ marginTop: 8 }} onClick={handleSave}>
            <Save size={15} /> Save
          </button>
        )}
      </div>

      {/* Settings */}
      <div className="card" style={{ padding: 4, marginBottom: 16, overflow: 'hidden' }}>
        {[
          { icon: Bell, label: 'Notifications', sub: 'Appointment reminders', action: () => alert('Notification settings') },
          { icon: Shield, label: 'Privacy & Security', sub: 'Manage data access', action: () => alert('Privacy settings — control which providers can view your records') },
          { icon: MapPin, label: 'Location', sub: 'Used for finding nearby doctors', action: () => alert('Location settings') },
        ].map(({ icon: Icon, label, sub, action }) => (
          <button key={label} onClick={action}
            style={{
              width: '100%', padding: '14px 18px',
              display: 'flex', alignItems: 'center', gap: 14,
              background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: '1px solid var(--border)',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              transition: 'background 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}>
            <div style={{ width: 36, height: 36, background: 'var(--bg)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={17} color="var(--text-secondary)" />
            </div>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub}</div>
            </div>
            <ChevronRight size={16} color="var(--text-muted)" />
          </button>
        ))}
        {/* Remove border on last visible item */}
        <button onClick={signOut}
          style={{
            width: '100%', padding: '14px 18px',
            display: 'flex', alignItems: 'center', gap: 14,
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}>
          <div style={{ width: 36, height: 36, background: '#FEF2F2', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LogOut size={17} color="var(--danger)" />
          </div>
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--danger)' }}>Sign Out</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sign out of your account</div>
          </div>
        </button>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 32 }}>
        E-Health Citizen ID · Republic of the Philippines<br />
        Secured by Department of Health (DOH)
      </p>
    </div>
  )
}
