import { useEffect, useRef } from 'react'

const tasks = [
  {
    id: 'translator',
    icon: '🌐',
    label: 'Task 1',
    title: 'Language Translator',
    desc: 'Translate text between 50+ languages with auto-detection, copy-to-clipboard, and text-to-speech support.',
    tech: ['LibreTranslate API', 'NLP', 'TTS'],
    color: '#4f8ef7',
    glow: 'rgba(79,142,247,0.15)',
  },
  {
    id: 'chatbot',
    icon: '🤖',
    label: 'Task 2',
    title: 'AI FAQ Chatbot',
    desc: 'NLP-powered chatbot using cosine similarity and TF-IDF to match your questions to the best answers.',
    tech: ['scikit-learn', 'NLTK', 'Cosine Similarity'],
    color: '#8b5cf6',
    glow: 'rgba(139,92,246,0.15)',
  },
  {
    id: 'detector',
    icon: '🎯',
    label: 'Task 4',
    title: 'Object Detection',
    desc: 'Real-time object detection via YOLO running server-side. Upload images or use webcam capture.',
    tech: ['YOLOv8', 'OpenCV', 'FastAPI'],
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.15)',
  },
]

const stats = [
  { value: '50+', label: 'Languages' },
  { value: '3', label: 'AI Models' },
  { value: '80+', label: 'FAQ Topics' },
  { value: '80', label: 'YOLO Classes' },
]

export default function Landing({ setPage }) {
  const heroRef = useRef()

  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    let frame
    let t = 0
    const animate = () => {
      t += 0.003
      el.style.backgroundPosition = `${Math.sin(t) * 20}% ${Math.cos(t * 0.7) * 20}%`
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '80px 24px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div ref={heroRef} style={{
          position: 'absolute', inset: 0, zIndex: 0,
          background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(79,142,247,0.12) 0%, transparent 70%)',
          transition: 'background-position 0.1s',
        }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 800, margin: '0 auto' }}>
          <div className="badge badge-blue fade-in" style={{ marginBottom: 24 }}>
            ⚡ CodeAlpha AI Internship — 2025
          </div>
          <h1 className="fade-in" style={{ fontSize: 'clamp(40px,6vw,72px)', fontWeight: 700, lineHeight: 1.1, marginBottom: 24 }}>
            The Complete
            <br />
            <span className="gradient-text">AI Task Suite</span>
          </h1>
          <p className="fade-in" style={{ fontSize: 18, color: '#9090b0', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Three production-grade AI modules — translation, conversational NLP, and computer vision — built as one unified platform.
          </p>

          {/* Stats bar */}
          <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap', marginBottom: 48 }}>
            {stats.map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#4f8ef7' }}>{s.value}</div>
                <div style={{ fontSize: 13, color: '#9090b0' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => setPage('translator')}>
              🚀 Explore Tasks
            </button>
            <a
              className="btn-ghost"
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              View on GitHub →
            </a>
          </div>
        </div>
      </section>

      {/* Task Cards */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ fontSize: 12, letterSpacing: 2, color: '#9090b0', textTransform: 'uppercase', marginBottom: 12 }}>Completed Modules</p>
          <h2 style={{ fontSize: 36, fontWeight: 700 }}>Three Tasks, One Platform</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px,1fr))', gap: 24 }}>
          {tasks.map((task, i) => (
            <div
              key={task.id}
              className="glass fade-in"
              style={{ padding: 32, animationDelay: `${i * 0.1}s`, cursor: 'pointer' }}
              onClick={() => setPage(task.id)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: `rgba(${task.color === '#4f8ef7' ? '79,142,247' : task.color === '#8b5cf6' ? '139,92,246' : '6,182,212'},0.15)`,
                  border: `1px solid ${task.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28
                }}>{task.icon}</div>
                <span style={{
                  fontSize: 11, fontWeight: 700, color: task.color, letterSpacing: 1.5,
                  background: `${task.color}15`, border: `1px solid ${task.color}40`,
                  padding: '4px 10px', borderRadius: 20, textTransform: 'uppercase'
                }}>{task.label}</span>
              </div>
              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>{task.title}</h3>
              <p style={{ color: '#9090b0', lineHeight: 1.6, marginBottom: 20, fontSize: 14 }}>{task.desc}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {task.tech.map(t => (
                  <span key={t} style={{
                    fontSize: 11, color: '#9090b0',
                    background: '#1e1e2a', border: '1px solid #2a2a3a',
                    padding: '4px 10px', borderRadius: 20
                  }} className="mono">{t}</span>
                ))}
              </div>
              <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 6, color: task.color, fontSize: 14, fontWeight: 600 }}>
                Open Module <span>→</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture section */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        <div className="glass" style={{ padding: 40 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>🏗️ System Architecture</h2>
          <p style={{ color: '#9090b0', marginBottom: 32 }}>Decoupled React frontend + FastAPI backend with dedicated AI modules</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: 20 }}>
            {[
              { icon: '⚛️', title: 'React + Vite', desc: 'Fast, responsive UI with Tailwind & custom CSS', color: '#4f8ef7' },
              { icon: '🐍', title: 'FastAPI (Python)', desc: 'High-performance async backend serving all AI endpoints', color: '#8b5cf6' },
              { icon: '🧠', title: 'AI/ML Models', desc: 'NLTK, scikit-learn, YOLOv8, LibreTranslate', color: '#06b6d4' },
              { icon: '📦', title: 'GitHub Ready', desc: 'Clean folder structure, README, requirements.txt', color: '#10b981' },
            ].map(item => (
              <div key={item.title} style={{
                background: '#111118', border: '1px solid #2a2a3a',
                borderRadius: 12, padding: 20
              }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{item.icon}</div>
                <div style={{ fontWeight: 600, marginBottom: 6, color: item.color }}>{item.title}</div>
                <div style={{ fontSize: 13, color: '#9090b0', lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #2a2a3a', padding: '32px 24px', textAlign: 'center', color: '#505070' }}>
        <p style={{ fontSize: 14 }}>
          Built for <span style={{ color: '#4f8ef7' }}>CodeAlpha AI Internship</span> · 
          React + FastAPI + YOLOv8 + NLTK ·
          <span style={{ marginLeft: 8 }}>🇮🇳 India</span>
        </p>
      </footer>
    </div>
  )
}
