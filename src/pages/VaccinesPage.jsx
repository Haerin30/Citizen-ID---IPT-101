import React from 'react'
import db from '../data/db.json'
import { Syringe, CheckCircle2, Calendar, Plus, Building2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function VaccinesPage() {
  const navigate = useNavigate()
  const { vaccinations } = db

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Vaccination History</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{vaccinations.length} vaccines recorded</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => alert('Request vaccination record upload from your healthcare provider.')}>
          <Plus size={15} /> Add
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {vaccinations.map(v => (
          <div key={v.id} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: '#F0FDF4', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Syringe size={20} color="#16A34A" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{v.vaccine}</span>
                  <span className="badge badge-success"><CheckCircle2 size={10} /> Done</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{v.dose}</div>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={12} />
                    {new Date(v.date).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Building2 size={12} /> {v.facility}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--primary-light)', border: '1px solid #BFDBFE', borderRadius: 12, padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--primary)', marginBottom: 6 }}>Need a vaccine?</div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
          Book a vaccination appointment at a DOH-accredited clinic near you.
        </p>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/book')}>
          Book Vaccination
        </button>
      </div>
    </div>
  )
}
