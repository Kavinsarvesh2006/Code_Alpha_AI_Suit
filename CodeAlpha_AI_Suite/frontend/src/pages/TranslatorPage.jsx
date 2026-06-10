import { useState } from 'react'

const LANGUAGES = [
  { code: 'auto', name: '🔍 Auto-Detect' },
  { code: 'en', name: '🇬🇧 English' },
  { code: 'es', name: '🇪🇸 Spanish' },
  { code: 'fr', name: '🇫🇷 French' },
  { code: 'de', name: '🇩🇪 German' },
  { code: 'it', name: '🇮🇹 Italian' },
  { code: 'pt', name: '🇵🇹 Portuguese' },
  { code: 'ru', name: '🇷🇺 Russian' },
  { code: 'zh', name: '🇨🇳 Chinese (Simplified)' },
  { code: 'ja', name: '🇯🇵 Japanese' },
  { code: 'ko', name: '🇰🇷 Korean' },
  { code: 'ar', name: '🇸🇦 Arabic' },
  { code: 'hi', name: '🇮🇳 Hindi' },
  { code: 'bn', name: '🇧🇩 Bengali' },
  { code: 'ta', name: '🇮🇳 Tamil' },
  { code: 'te', name: '🇮🇳 Telugu' },
  { code: 'ml', name: '🇮🇳 Malayalam' },
  { code: 'nl', name: '🇳🇱 Dutch' },
  { code: 'pl', name: '🇵🇱 Polish' },
  { code: 'sv', name: '🇸🇪 Swedish' },
  { code: 'tr', name: '🇹🇷 Turkish' },
  { code: 'vi', name: '🇻🇳 Vietnamese' },
  { code: 'th', name: '🇹🇭 Thai' },
  { code: 'id', name: '🇮🇩 Indonesian' },
  { code: 'uk', name: '🇺🇦 Ukrainian' },
]

const TARGET_LANGS = LANGUAGES.filter(l => l.code !== 'auto')

// Using MyMemory free translation API (no key required for demo)
async function translateText(text, source, target) {
  const src = source === 'auto' ? 'en' : source
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${target}`
  const res = await fetch(url)
  const data = await res.json()
  if (data.responseStatus === 200) {
    return data.responseData.translatedText
  }
  throw new Error('Translation failed')
}

export default function TranslatorPage() {
  const [inputText, setInputText] = useState('')
  const [outputText, setOutputText] = useState('')
  const [sourceLang, setSourceLang] = useState('auto')
  const [targetLang, setTargetLang] = useState('es')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [history, setHistory] = useState([])

  const handleTranslate = async () => {
    if (!inputText.trim()) return
    setLoading(true)
    setError('')
    setOutputText('')
    try {
      const result = await translateText(inputText, sourceLang, targetLang)
      setOutputText(result)
      setHistory(h => [{ input: inputText, output: result, from: sourceLang, to: targetLang, time: new Date().toLocaleTimeString() }, ...h.slice(0, 4)])
    } catch (e) {
      setError('Translation failed. Please check your connection and try again.')
    }
    setLoading(false)
  }

  const handleSpeak = (text, lang) => {
    if (!window.speechSynthesis) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    window.speechSynthesis.speak(utterance)
  }

  const handleCopy = async () => {
    if (!outputText) return
    await navigator.clipboard.writeText(outputText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSwap = () => {
    if (sourceLang === 'auto') return
    const tmp = sourceLang
    setSourceLang(targetLang)
    setTargetLang(tmp)
    setInputText(outputText)
    setOutputText(inputText)
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 36 }}>🌐</span>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>Language Translator</h1>
            <p style={{ color: '#9090b0', fontSize: 14 }}>Task 1 — Powered by MyMemory Translation API · 25+ Languages</p>
          </div>
        </div>
      </div>

      {/* Language selectors + swap */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#9090b0', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Source Language</label>
          <select className="select" value={sourceLang} onChange={e => setSourceLang(e.target.value)}>
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
        </div>

        <button
          onClick={handleSwap}
          disabled={sourceLang === 'auto'}
          style={{
            marginTop: 22, background: '#16161f', border: '1px solid #2a2a3a',
            borderRadius: 10, padding: '12px 16px', cursor: 'pointer',
            color: sourceLang === 'auto' ? '#505070' : '#9090b0',
            fontSize: 18, transition: 'all 0.2s',
          }}
          title="Swap languages"
        >⇄</button>

        <div style={{ flex: 1, minWidth: 200 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#9090b0', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Target Language</label>
          <select className="select" value={targetLang} onChange={e => setTargetLang(e.target.value)}>
            {TARGET_LANGS.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
        </div>
      </div>

      {/* Text areas */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Input */}
        <div className="glass" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: '#9090b0', fontWeight: 500 }}>Input Text</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => handleSpeak(inputText, sourceLang === 'auto' ? 'en' : sourceLang)}
                disabled={!inputText}
                style={{ background: 'none', border: '1px solid #2a2a3a', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', color: '#9090b0', fontSize: 14 }}
                title="Speak input"
              >🔊</button>
              <button
                onClick={() => { setInputText(''); setOutputText(''); setCharCount(0); }}
                style={{ background: 'none', border: '1px solid #2a2a3a', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', color: '#9090b0', fontSize: 14 }}
              >✕</button>
            </div>
          </div>
          <textarea
            className="textarea"
            placeholder="Enter text to translate..."
            value={inputText}
            onChange={e => { setInputText(e.target.value); setCharCount(e.target.value.length) }}
            style={{ minHeight: 180, border: 'none', background: 'transparent', padding: 0 }}
          />
          <div style={{ textAlign: 'right', fontSize: 12, color: '#505070', marginTop: 8 }}>{charCount} chars</div>
        </div>

        {/* Output */}
        <div className="glass" style={{ padding: 20, position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: '#9090b0', fontWeight: 500 }}>Translation</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => handleSpeak(outputText, targetLang)}
                disabled={!outputText}
                style={{ background: 'none', border: '1px solid #2a2a3a', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', color: '#9090b0', fontSize: 14 }}
              >🔊</button>
              <button
                onClick={handleCopy}
                disabled={!outputText}
                style={{ background: copied ? 'rgba(16,185,129,0.15)' : 'none', border: `1px solid ${copied ? '#10b981' : '#2a2a3a'}`, borderRadius: 8, padding: '4px 10px', cursor: 'pointer', color: copied ? '#10b981' : '#9090b0', fontSize: 14 }}
              >{copied ? '✓ Copied' : '📋 Copy'}</button>
            </div>
          </div>
          <div style={{ minHeight: 180, display: 'flex', alignItems: loading ? 'center' : 'flex-start', justifyContent: loading ? 'center' : 'flex-start' }}>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: '#9090b0' }}>
                <div className="spinner" />
                <span style={{ fontSize: 13 }}>Translating...</span>
              </div>
            ) : outputText ? (
              <p className="fade-in" style={{ fontSize: 16, lineHeight: 1.7, color: '#f0f0f8' }}>{outputText}</p>
            ) : (
              <p style={{ color: '#505070', fontSize: 14 }}>Translation will appear here...</p>
            )}
          </div>
          {error && <p style={{ color: '#f87171', fontSize: 13, marginTop: 8 }}>{error}</p>}
        </div>
      </div>

      {/* Translate button */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <button
          className="btn-primary"
          onClick={handleTranslate}
          disabled={loading || !inputText.trim()}
          style={{ padding: '14px 48px', fontSize: 16 }}
        >
          {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Translating...</> : '🌐 Translate'}
        </button>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#9090b0' }}>Recent Translations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {history.map((h, i) => (
              <div key={i} className="glass" style={{ padding: '16px 20px', cursor: 'pointer' }} onClick={() => { setInputText(h.input); setOutputText(h.output); setSourceLang(h.from); setTargetLang(h.to); }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: '#4f8ef7' }}>{h.from} → {h.to}</span>
                  <span style={{ fontSize: 12, color: '#505070' }}>{h.time}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <p style={{ fontSize: 13, color: '#9090b0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.input}</p>
                  <p style={{ fontSize: 13, color: '#f0f0f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.output}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="glass" style={{ padding: 28, marginTop: 40 }}>
        <h3 style={{ fontWeight: 600, marginBottom: 16 }}>⚙️ How It Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 20 }}>
          {[
            { step: '01', title: 'Input Text', desc: 'User enters text and selects source/target language' },
            { step: '02', title: 'API Request', desc: 'Request sent to MyMemory Translation API' },
            { step: '03', title: 'NLP Processing', desc: 'Server translates using neural machine translation' },
            { step: '04', title: 'Display + TTS', desc: 'Result shown with copy and text-to-speech options' },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', gap: 12 }}>
              <span className="mono" style={{ color: '#4f8ef7', fontWeight: 700, fontSize: 18 }}>{s.step}</span>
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
