import React, { useEffect, useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getSupabase } from '../lib/supabase'
import {
  Home, Calendar, FileText, Pill, Syringe,
  AlertCircle, QrCode, User, LogOut, Bell,
  Menu, X, Activity, ChevronRight
} from 'lucide-react'

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/book', icon: Calendar, label: 'Book' },
  { path: '/appointments', icon: Calendar, label: 'Appointments' },
  { path: '/records', icon: FileText, label: 'Records' },
  { path: '/meds', icon: Pill, label: 'Meds' },
  { path: '/vaccines', icon: Syringe, label: 'Vaccines' },
  { path: '/emergency', icon: AlertCircle, label: 'Emergency' },
  { path: '/qr', icon: QrCode, label: 'My Health ID' },
  { path: '/profile', icon: User, label: 'Profile' },
]

const mobileNav = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/book', icon: Calendar, label: 'Book' },
  { path: '/records', icon: FileText, label: 'Records' },
  { path: '/qr', icon: QrCode, label: 'QR ID' },
  { path: '/profile', icon: User, label: 'Profile' },
]

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifCount] = useState(2)
  const [displayName, setDisplayName] = useState('Loading...')
  const [nameLoading, setNameLoading] = useState(true)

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

  const name = nameLoading ? 'Loading...' : displayName
  const citizenId = user?.user_metadata?.citizen_id || 'PH-1234-5678'

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <div className="app-layout">
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          zIndex: 99, display: 'none'
        }} className="sidebar-overlay" />
      )}

      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36,
              background: 'var(--gradient)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0
            }}>
              <Activity size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 }}>E-Health</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Citizen ID</div>
            </div>
          </div>
        </div>

        {/* User card */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{
            background: 'var(--gradient)', borderRadius: 12, padding: '14px 16px', color: 'white'
          }}>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 2 }}>Citizen</div>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{name}</div>
            <div style={{ fontSize: 11, opacity: 0.7, fontFamily: 'DM Sans, sans-serif' }}>{citizenId}</div>
          </div>
        </div>

        {/* Nav */}
        <nav
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 12px',
            paddingBottom: 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))'
          }}
        >
          {navItems.map(({ path, icon: Icon, label }) => (
            <button key={path} onClick={() => { navigate(path); setSidebarOpen(false) }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                width: '100%', padding: '10px 12px',
                borderRadius: 10, border: 'none', cursor: 'pointer',
                background: isActive(path) ? 'var(--primary-light)' : 'transparent',
                color: isActive(path) ? 'var(--primary)' : 'var(--text-secondary)',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: 13, fontWeight: isActive(path) ? 700 : 500,
                transition: 'all 0.2s', marginBottom: 2,
                textAlign: 'left'
              }}>
              <Icon size={18} />
              <span style={{ flex: 1 }}>{label}</span>
              {isActive(path) && <ChevronRight size={14} />}
            </button>
          ))}
        </nav>

        {/* Sign out */}
        <div style={{ padding: '12px 12px', borderTop: '1px solid var(--border)' }}>
          <button onClick={async () => {
            // await signOut()
            await signOut() // Updated auth flow
            navigate('/login') // Updated auth flow
          }}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '10px 12px',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: 'transparent', color: 'var(--danger)',
              fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, fontWeight: 600,
              transition: 'all 0.2s'
            }}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                display: 'none', padding: 8, borderRadius: 8,
                border: 'none', background: 'var(--bg)', cursor: 'pointer',
                color: 'var(--text-secondary)'
              }}
              className="hamburger-btn">
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, background: 'var(--gradient)',
                borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Activity size={14} color="white" />
              </div>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>E-Health</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => navigate('/qr')}
              style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: 'var(--primary-light)', color: 'var(--primary)', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <QrCode size={15} /> My Health ID
            </button>
            <button style={{ position: 'relative', padding: 8, borderRadius: 10, border: 'none', background: 'var(--bg)', cursor: 'pointer', color: 'var(--text-secondary)' }}
              onClick={() => navigate('/appointments')}>
              <Bell size={20} />
              {notifCount > 0 && (
                <span style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 16, height: 16, background: 'var(--danger)',
                  borderRadius: '50%', fontSize: 10, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700
                }}>{notifCount}</span>
              )}
            </button>
          </div>
        </div>

        {/* Page */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav">
        <div className="mobile-nav-items">
          {mobileNav.map(({ path, icon: Icon, label }) => (
            <button key={path} className={`mobile-nav-item${isActive(path) ? ' active' : ''}`}
              onClick={() => navigate(path)}>
              <Icon size={22} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      <style>{`
        @media (max-width: 768px) {
          .hamburger-btn { display: flex !important; }
          .sidebar-overlay { display: block !important; }
        }
      `}</style>
    </div>
  )
}
