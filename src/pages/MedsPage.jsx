import React, { useState } from 'react'
import db from '../data/db.json'
import { Pill, Plus, Clock, User, CheckCircle2, XCircle } from 'lucide-react'

export default function MedsPage() {
  const [meds, setMeds] = useState(db.medications)
  const active = meds.filter(m => m.active)
  const inactive = meds.filter(m => !m.active)

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Medications</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{active.length} active prescription{active.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => alert('Add new medication — contact your doctor or pharmacist')}>
          <Plus size={15} /> Add
        </button>
      </div>

      {/* Active */}
      <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Active</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {active.map(med => (
          <div key={med.id} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: '#FFF7ED', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Pill size={20} color="#EA580C" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{med.name}</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} />{med.frequency}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={12} />{med.prescribed_by}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Since {new Date(med.since).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <button className="btn btn-sm btn-secondary" onClick={() => alert(`Refill request sent for ${med.name}`)}>
                Refill
              </button>
              <button className="btn btn-sm btn-outline" onClick={() => alert(`Details: ${med.name}\nFrequency: ${med.frequency}\nPrescribed by: ${med.prescribed_by}`)}>
                Details
              </button>
              <button className="btn btn-sm btn-danger" style={{ marginLeft: 'auto' }}
                onClick={() => {
                  if (window.confirm(`Mark ${med.name} as inactive?`)) {
                    setMeds(prev => prev.map(m => m.id === med.id ? { ...m, active: false } : m))
                  }
                }}>
                Stop
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inactive */}
      {inactive.length > 0 && (
        <>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Previous</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {inactive.map(med => (
              <div key={med.id} className="card" style={{ padding: 14, opacity: 0.6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <XCircle size={18} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{med.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{med.frequency}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
