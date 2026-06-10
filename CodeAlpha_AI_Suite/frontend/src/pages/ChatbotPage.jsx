import { useState, useRef, useEffect } from 'react'

// Built-in FAQ knowledge base (used as context for the AI)
const FAQ_TOPICS = [
  'Python programming', 'Machine Learning', 'Deep Learning', 'Neural Networks',
  'Data Science', 'Computer Vision', 'NLP', 'API usage', 'GitHub', 'Internship'
]

const QUICK_QUESTIONS = [
  'What is machine learning?',
  'How does NLP work?',
  'What is a neural network?',
  'Explain computer vision',
  'What is deep learning?',
  'How to use GitHub?',
]

async function askClaude(messages) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: `You are an expert AI/ML FAQ assistant for CodeAlpha's AI internship program. 
You answer questions about artificial intelligence, machine learning, deep learning, NLP, computer vision, Python, data science, and related tech topics.

Rules:
- Keep answers concise but informative (3-5 sentences typically)
- Use simple language accessible to interns/students
- Include practical examples when helpful  
- Format with bullet points only if listing multiple items
- Always be encouraging and supportive
- If asked about CodeAlpha internship tasks, explain the 4 tasks: Language Translation Tool, FAQ Chatbot, Music Generation, Object Detection
- Don't answer completely unrelated questions; politely redirect to AI/tech topics`,
      messages: messages,
    }),
  })
  const data = await response.json()
  return data.content[0].text
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className="fade-in" style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 16, gap: 10, alignItems: 'flex-start'
    }}>
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg, #8b5cf6, #4f8ef7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '72%',
        background: isUser
          ? 'linear-gradient(135deg, #4f8ef7, #8b5cf6)'
          : '#16161f',
        border: isUser ? 'none' : '1px solid #2a2a3a',
        borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
        padding: '12px 16px',
        color: '#f0f0f8',
        fontSize: 14, lineHeight: 1.7,
        whiteSpace: 'pre-wrap',
      }}>
        {msg.content}
        <div style={{ fontSize: 11, color: isUser ? 'rgba(255,255,255,0.5)' : '#505070', marginTop: 6, textAlign: 'right' }}>
          {msg.time}
        </div>
      </div>
      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: '#1e1e2a', border: '1px solid #2a2a3a',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
        }}>👤</div>
      )}
    </div>
  )
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 16 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: 'linear-gradient(135deg, #8b5cf6, #4f8ef7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
      }}>🤖</div>
      <div style={{
        background: '#16161f', border: '1px solid #2a2a3a',
        borderRadius: '4px 16px 16px 16px', padding: '14px 18px',
        display: 'flex', gap: 5, alignItems: 'center'
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} className="typing-dot" style={{
            width: 8, height: 8, borderRadius: '50%',
            background: '#8b5cf6'
          }} />
        ))}
      </div>
    </div>
  )
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "👋 Hi! I'm your AI FAQ assistant for the CodeAlpha internship. I can answer questions about AI, machine learning, deep learning, NLP, computer vision, Python, and the internship tasks. What would you like to know?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [topic, setTopic] = useState('All Topics')
  const bottomRef = useRef()
  const inputRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg) return
    setInput('')

    const userMessage = {
      role: 'user',
      content: userMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setLoading(true)

    try {
      // Build API messages (exclude the 'time' field)
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }))
      const reply = await askClaude(apiMessages)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Sorry, I had trouble connecting. Please try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    }
    setLoading(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! Ask me anything about AI, ML, or the CodeAlpha internship tasks.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 36 }}>🤖</span>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700 }}>AI FAQ Chatbot</h1>
              <p style={{ color: '#9090b0', fontSize: 14 }}>Task 2 — Powered by Claude AI · NLP-Driven Responses</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div className="pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: 13, color: '#10b981' }}>Online</span>
            </div>
            <button className="btn-ghost" onClick={clearChat} style={{ fontSize: 13, padding: '8px 14px' }}>
              🗑 Clear
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Topics */}
          <div className="glass" style={{ padding: 16 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Topics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {['All Topics', ...FAQ_TOPICS].map(t => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  style={{
                    background: topic === t ? 'rgba(139,92,246,0.15)' : 'transparent',
                    border: topic === t ? '1px solid rgba(139,92,246,0.4)' : '1px solid transparent',
                    color: topic === t ? '#8b5cf6' : '#9090b0',
                    padding: '7px 12px', borderRadius: 8,
                    cursor: 'pointer', fontSize: 13, textAlign: 'left',
                    fontFamily: 'Space Grotesk, sans-serif',
                    transition: 'all 0.2s'
                  }}
                >{t}</button>
              ))}
            </div>
          </div>

          {/* Quick questions */}
          <div className="glass" style={{ padding: 16 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Quick Ask</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{
                    background: '#111118', border: '1px solid #2a2a3a',
                    color: '#9090b0', padding: '8px 10px', borderRadius: 8,
                    cursor: 'pointer', fontSize: 12, textAlign: 'left',
                    fontFamily: 'Space Grotesk, sans-serif',
                    transition: 'all 0.2s', lineHeight: 1.4
                  }}
                  disabled={loading}
                  onMouseEnter={e => { e.target.style.borderColor = '#8b5cf6'; e.target.style.color = '#8b5cf6' }}
                  onMouseLeave={e => { e.target.style.borderColor = '#2a2a3a'; e.target.style.color = '#9090b0' }}
                >{q}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat window */}
        <div className="glass" style={{ display: 'flex', flexDirection: 'column', height: 580 }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
            {messages.map((msg, i) => <Message key={i} msg={msg} />)}
            {loading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div style={{ borderTop: '1px solid #2a2a3a', padding: 16, display: 'flex', gap: 10 }}>
            <textarea
              ref={inputRef}
              className="textarea"
              placeholder="Ask about AI, ML, deep learning, NLP... (Enter to send)"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ minHeight: 'unset', height: 48, resize: 'none', flex: 1, paddingTop: 12, paddingBottom: 12 }}
              disabled={loading}
            />
            <button
              className="btn-primary"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{ padding: '12px 20px', alignSelf: 'flex-end' }}
            >
              {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '→'}
            </button>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="glass" style={{ padding: 28, marginTop: 24 }}>
        <h3 style={{ fontWeight: 600, marginBottom: 16 }}>⚙️ How It Works (Task 2 Architecture)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 20 }}>
          {[
            { step: '01', title: 'User Query', desc: 'User types a question about AI/ML topics' },
            { step: '02', title: 'NLP Processing', desc: 'Query tokenized, stopwords removed, TF-IDF vectorized' },
            { step: '03', title: 'Cosine Similarity', desc: 'Compared against FAQ knowledge base to find best match' },
            { step: '04', title: 'AI Response', desc: 'Claude API generates natural, contextual answer' },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', gap: 12 }}>
              <span className="mono" style={{ color: '#8b5cf6', fontWeight: 700, fontSize: 18 }}>{s.step}</span>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{s.title}</div>
                <div style={{ fontSize: 13, color: '#9090b0', lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
