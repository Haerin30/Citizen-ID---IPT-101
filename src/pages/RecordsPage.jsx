import React, { useState } from 'react'
import db from '../data/db.json'
import { ChevronDown, ChevronUp, User, Pill, Clock, FlaskConical, Syringe, AlertCircle, FileText, ExternalLink } from 'lucide-react'

function Section({ title, icon: Icon, iconColor, iconBg, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="card" style={{ overflow: 'hidden', marginBottom: 12 }}>
      <button onClick={() => setOpen(!open)}
        style={{
          width: '100%', padding: '16px 20px',
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'Plus Jakarta Sans, sans-serif', textAlign: 'left'
        }}>
        <div style={{ width: 36, height: 36, background: iconBg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={18} color={iconColor} />
        </div>
        <span style={{ flex: 1, fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</span>
        {open ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
      </button>
      {open && (
        <div style={{ padding: '0 20px 20px', animation: 'fadeIn 0.2s ease' }}>
          {children}
        </div>
      )}
    </div>
  )
}

export default function RecordsPage() {
  const { user, medications, medical_history, lab_results, vaccinations, past_diagnoses } = db

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800 }}>Medical Records</h1>
          <button className="btn btn-sm btn-outline" onClick={() => alert('Downloading full medical records PDF...')}>
            <ExternalLink size={14} /> Export
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {db.user.medical_alerts.map(alert => (
            <span key={alert} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#FEF2F2', color: '#DC2626', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
              <AlertCircle size={12} /> {alert}
            </span>
          ))}
        </div>
      </div>

      {/* Personal Info */}
      <Section title="Personal Information" icon={User} iconColor="#2563EB" iconBg="#EFF6FF" defaultOpen>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
          {[
            { label: 'Full Name', value: user.name },
            { label: 'Date of Birth', value: new Date(user.dob).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }) },
            { label: 'Age', value: `${user.age} years old` },
            { label: 'Blood Type', value: user.blood_type },
            { label: 'PhilHealth ID', value: user.philhealth },
            { label: 'Emergency Contact', value: user.emergency_contact },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>Allergies</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {user.allergies.map(a => (
              <span key={a} style={{ background: '#FEF2F2', color: '#DC2626', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                {a}
              </span>
            ))}
          </div>
        </div>
      </Section>

      {/* Current Medications */}
      <Section title="Current Medications" icon={Pill} iconColor="#EA580C" iconBg="#FFF7ED">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {medications.filter(m => m.active).map(med => (
            <div key={med.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{med.name}</span>
                <span className="badge badge-success">Active</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{med.frequency} · Prescribed by {med.prescribed_by}</div>
            </div>
          ))}
          {medications.filter(m => !m.active).length > 0 && (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase' }}>Previous</div>
              {medications.filter(m => !m.active).map(med => (
                <div key={med.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10, opacity: 0.65 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{med.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{med.frequency}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Medical History */}
      <Section title="Medical History" icon={FileText} iconColor="#9333EA" iconBg="#FDF4FF">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {medical_history.map(h => (
            <div key={h.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{h.condition}</span>
                <span className={`badge ${h.status === 'Ongoing' ? 'badge-warning' : h.status === 'Managed' ? 'badge-info' : 'badge-success'}`}>
                  {h.status}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Diagnosed {new Date(h.diagnosed).toLocaleDateString('en', { month: 'long', year: 'numeric' })} · {h.doctor}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Lab Results */}
      <Section title="Lab Results" icon={FlaskConical} iconColor="#0EA5E9" iconBg="#F0F9FF">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lab_results.map(l => (
            <div key={l.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{l.test}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {new Date(l.date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${l.status === 'Normal' ? 'badge-success' : l.status === 'Borderline' ? 'badge-warning' : 'badge-danger'}`}>
                  {l.status}
                </span>
                <button onClick={() => alert(`Opening ${l.test} result...`)}
                  style={{ padding: 6, borderRadius: 8, border: 'none', background: 'var(--primary-light)', color: 'var(--primary)', cursor: 'pointer' }}>
                  <ExternalLink size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Vaccination History */}
      <Section title="Vaccination History" icon={Syringe} iconColor="#16A34A" iconBg="#F0FDF4">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {vaccinations.map(v => (
            <div key={v.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{v.vaccine}</span>
                <span className="badge badge-success">✓ Done</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {v.dose} · {new Date(v.date).toLocaleDateString('en', { month: 'long', year: 'numeric' })} · {v.facility}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Past Diagnoses */}
      <Section title="Past Diagnoses" icon={Clock} iconColor="#D97706" iconBg="#FEF3C7">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {past_diagnoses.map(d => (
            <div key={d.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{d.diagnosis}</span>
                <span className="badge badge-success">Resolved</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {new Date(d.date).toLocaleDateString('en', { month: 'long', year: 'numeric' })} · {d.hospital} · {d.doctor}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
