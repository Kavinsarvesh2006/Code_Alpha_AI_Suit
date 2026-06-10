import { useState } from 'react'

const navItems = [
  { id: 'home', label: 'Home', icon: '⚡' },
  { id: 'translator', label: 'Translator', icon: '🌐' },
  { id: 'chatbot', label: 'AI Chatbot', icon: '🤖' },
  { id: 'detector', label: 'Object Detect', icon: '🎯' },
]

export default function Navbar({ page, setPage }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid #2a2a3a',
      padding: '0 24px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <div
          onClick={() => setPage('home')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700
          }}>A</div>
          <span style={{ fontWeight: 700, fontSize: 18 }}>
            <span className="gradient-text">AI</span>
            <span style={{ color: '#9090b0', fontSize: 14, marginLeft: 6 }}>Suite</span>
          </span>
          <span style={{
            fontSize: 10, fontWeight: 600, color: '#4f8ef7',
            background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.3)',
            padding: '2px 8px', borderRadius: 20, letterSpacing: 1
          }}>CODEALPHA</span>
        </div>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', gap: 4 }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                background: page === item.id ? 'rgba(79,142,247,0.15)' : 'transparent',
                border: page === item.id ? '1px solid rgba(79,142,247,0.4)' : '1px solid transparent',
                color: page === item.id ? '#4f8ef7' : '#9090b0',
                padding: '8px 16px', borderRadius: 10,
                cursor: 'pointer', fontSize: 14, fontWeight: 500,
                fontFamily: 'Space Grotesk, sans-serif',
                display: 'flex', alignItems: 'center', gap: 6,
                transition: 'all 0.2s'
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* GitHub Badge */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
          style={{ fontSize: 13, padding: '8px 16px', textDecoration: 'none' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.82-.26.82-.58v-2.03c-3.34.72-4.04-1.61-4.04-1.61-.54-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.13 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.69.82.57C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          GitHub
        </a>
      </div>
    </nav>
  )
}
