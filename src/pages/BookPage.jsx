import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import db from '../data/db.json'
import {
  Search, Star, MapPin, ChevronLeft, ChevronRight,
  Clock, CheckCircle2, Calendar, X, Map as MapIcon, List
} from 'lucide-react'

const specialties = ['All', 'Cardiology', 'General', 'Pediatrics']

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function getDates(count = 7) {
  const result = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    result.push(d)
  }
  return result
}

function DoctorCard({ doc, onSelect }) {
  return (
    <div className="card" style={{ padding: 16, cursor: 'pointer', transition: 'all 0.2s' }}
      onClick={() => onSelect(doc)}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
          background: doc.avatar_color || '#EFF6FF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 800, color: doc.avatar_text_color || 'var(--primary)'
        }}>
          {doc.name.split(' ').slice(1, 3).map(n => n[0]).join('')}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{doc.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
              <Star size={13} fill="#F59E0B" color="#F59E0B" />
              <span style={{ fontSize: 13, fontWeight: 700 }}>{doc.rating}</span>
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{doc.specialty}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)' }}>
            <MapPin size={12} /> {doc.hospital}
          </div>
          <div style={{ marginTop: 8 }}>
            {doc.available_today ? (
              <span style={{ fontSize: 12, fontWeight: 700, color: '#16A34A' }}>✓ Available Today</span>
            ) : (
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)' }}>Next Available: {doc.next_available}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Lazy-loaded map component
function DoctorMap({ doctors, selectedDoc, onSelect }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Dynamic import of leaflet
    import('leaflet').then(L => {
      const map = L.map(mapRef.current).setView([9.654, 123.860], 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map)

      doctors.forEach(doc => {
        const icon = L.divIcon({
          html: `<div style="background:${doc.available_today ? '#2563EB' : '#94A3B8'};color:white;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.2);font-family:Plus Jakarta Sans,sans-serif">${doc.name.split(' ').slice(1, 3).join(' ')}</div>`,
          className: '',
          iconAnchor: [50, 16]
        })
        const marker = L.marker([doc.lat, doc.lng], { icon }).addTo(map)
        marker.bindPopup(`<strong>${doc.name}</strong><br>${doc.specialty}<br>${doc.hospital}`)
        marker.on('click', () => onSelect(doc))
      })

      mapInstanceRef.current = map
    }).catch(() => {
      console.warn('Leaflet not loaded yet')
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  return <div ref={mapRef} style={{ height: 340, borderRadius: 'var(--radius)', zIndex: 1 }} />
}

// Booking confirmation modal
function BookingModal({ doctor, onClose }) {
  const navigate = useNavigate()
  const dates = getDates(7)
  const [selectedDate, setSelectedDate] = useState(0)
  const [selectedTime, setSelectedTime] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    if (!selectedTime) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setLoading(false)
    setConfirmed(true)
  }

  if (confirmed) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box" style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
          <div style={{
            width: 64, height: 64,
            background: 'linear-gradient(135deg, #DCFCE7, #D1FAE5)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 4px 16px rgba(16,185,129,0.25)'
          }}>
            <CheckCircle2 size={32} color="#16A34A" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Booking Confirmed!</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
            Your appointment has been successfully scheduled.
          </p>
          <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 16, marginBottom: 20, textAlign: 'left' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>Doctor</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{doctor.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{doctor.specialty}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>Schedule</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{dates[selectedDate].toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selectedTime}</div>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button className="btn btn-outline btn-full" onClick={() => alert('Calendar integration: Add to system calendar')}>
              <Calendar size={16} /> Add to Calendar
            </button>
            <button className="btn btn-secondary btn-full" onClick={() => alert('Receipt saved to your records')}>
              Save Receipt
            </button>
            <button className="btn btn-primary btn-full" onClick={() => { onClose(); navigate('/appointments') }}>
              View Appointments →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Book Appointment</h2>
          <button onClick={onClose} style={{ padding: 6, borderRadius: 8, border: 'none', background: 'var(--bg)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Doctor summary */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, padding: 14, background: 'var(--bg)', borderRadius: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: doctor.avatar_color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: doctor.avatar_text_color, flexShrink: 0 }}>
            {doctor.name.split(' ').slice(1, 3).map(n => n[0]).join('')}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{doctor.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{doctor.specialty}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={11} /> {doctor.hospital}
            </div>
          </div>
        </div>

        {/* Date selector */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={15} /> Select Date
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {dates.map((d, i) => (
              <button key={i} onClick={() => setSelectedDate(i)}
                style={{
                  flexShrink: 0, width: 52, padding: '10px 0',
                  borderRadius: 12, border: 'none', cursor: 'pointer',
                  background: selectedDate === i ? 'var(--primary)' : 'var(--bg)',
                  color: selectedDate === i ? 'white' : 'var(--text-secondary)',
                  textAlign: 'center', transition: 'all 0.2s',
                  fontFamily: 'Plus Jakarta Sans, sans-serif'
                }}>
                <div style={{ fontSize: 10, fontWeight: 600, marginBottom: 2 }}>{DAYS[d.getDay()]}</div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{d.getDate()}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Time selector */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={15} /> Select Time
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {doctor.schedule.map(time => (
              <button key={time} onClick={() => setSelectedTime(time)}
                style={{
                  padding: '10px 0',
                  borderRadius: 10, border: `2px solid ${selectedTime === time ? 'var(--primary)' : 'var(--border)'}`,
                  cursor: 'pointer', background: selectedTime === time ? 'var(--primary-light)' : 'white',
                  color: selectedTime === time ? 'var(--primary)' : 'var(--text-secondary)',
                  fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, fontWeight: 600,
                  transition: 'all 0.2s'
                }}>
                {time}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary btn-full btn-lg"
          disabled={!selectedTime || loading}
          onClick={handleConfirm}
          style={{ opacity: !selectedTime ? 0.6 : 1 }}>
          {loading ? <><span className="spinner" />Booking...</> : 'Confirm Appointment'}
        </button>
      </div>
    </div>
  )
}

export default function BookPage() {
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('All')
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [viewMode, setViewMode] = useState('list') // 'list' | 'map'

  const filtered = db.doctors.filter(d => {
    const matchSpecialty = specialty === 'All' || d.specialty.toLowerCase().includes(specialty.toLowerCase())
    const matchQuery = !query || d.name.toLowerCase().includes(query.toLowerCase()) || d.specialty.toLowerCase().includes(query.toLowerCase()) || d.hospital.toLowerCase().includes(query.toLowerCase())
    return matchSpecialty && matchQuery
  })

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Book Appointment</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Find and book a doctor near you</p>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input className="input-field" style={{ paddingLeft: 42 }}
          placeholder="Search doctor, specialty, or hospital..."
          value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      {/* Specialty filter + view toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {specialties.map(s => (
            <button key={s} className={`tag ${specialty === s ? 'tag-active' : 'tag-inactive'}`}
              onClick={() => setSpecialty(s)}>{s}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('list')}>
            <List size={14} /> List
          </button>
          <button className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('map')}>
            <MapIcon size={14} /> Map
          </button>
        </div>
      </div>

      {/* Map view */}
      {viewMode === 'map' && (
        <div style={{ marginBottom: 20 }}>
          <DoctorMap doctors={filtered} selectedDoc={selectedDoc} onSelect={setSelectedDoc} />
        </div>
      )}

      {/* Doctor list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No doctors found. Try a different search.
          </div>
        ) : (
          filtered.map(doc => <DoctorCard key={doc.id} doc={doc} onSelect={setSelectedDoc} />)
        )}
      </div>

      {/* Booking modal */}
      {selectedDoc && (
        <BookingModal doctor={selectedDoc} onClose={() => setSelectedDoc(null)} />
      )}
    </div>
  )
}
