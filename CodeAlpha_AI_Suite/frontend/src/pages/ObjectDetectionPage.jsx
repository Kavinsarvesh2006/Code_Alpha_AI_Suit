import { useState, useRef } from 'react'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

const YOLO_CLASSES = [
  'person','bicycle','car','motorcycle','airplane','bus','train','truck','boat',
  'traffic light','fire hydrant','stop sign','parking meter','bench','bird','cat',
  'dog','horse','sheep','cow','elephant','bear','zebra','giraffe','backpack',
  'umbrella','handbag','tie','suitcase','frisbee','skis','snowboard','sports ball',
  'kite','baseball bat','baseball glove','skateboard','surfboard','tennis racket',
  'bottle','wine glass','cup','fork','knife','spoon','bowl','banana','apple',
  'sandwich','orange','broccoli','carrot','hot dog','pizza','donut','cake','chair',
  'couch','potted plant','bed','dining table','toilet','tv','laptop','mouse',
  'remote','keyboard','cell phone','microwave','oven','toaster','sink','refrigerator',
  'book','clock','vase','scissors','teddy bear','hair drier','toothbrush'
]

const CONFIDENCE_COLORS = {
  high: '#10b981',
  medium: '#f59e0b',
  low: '#ef4444'
}

export default function ObjectDetectionPage() {
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [detections, setDetections] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confidence, setConfidence] = useState(0.5)
  const [mode, setMode] = useState('upload') // 'upload' | 'webcam'
  const fileRef = useRef()
  const videoRef = useRef()
  const canvasRef = useRef()
  const streamRef = useRef()

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a valid image file.')
      return
    }
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setDetections(null)
    setError('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const runDetection = async () => {
    if (!image) return
    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', image)
    formData.append('confidence', confidence)

    try {
      const res = await fetch(`${BACKEND_URL}/detect`, { method: 'POST', body: formData })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const data = await res.json()
      setDetections(data)
    } catch (e) {
      // Demo mode: simulate detection when backend not available
      setDetections({
        demo: true,
        detections: [
          { label: 'person', confidence: 0.92, bbox: [50, 30, 300, 450] },
          { label: 'laptop', confidence: 0.87, bbox: [320, 200, 550, 400] },
          { label: 'cell phone', confidence: 0.74, bbox: [400, 350, 480, 430] },
        ],
        count: 3,
        image_width: 640,
        image_height: 480
      })
      setError('⚠️ Backend not running — showing demo results. Start the FastAPI server for real detection.')
    }
    setLoading(false)
  }

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      streamRef.current = stream
      videoRef.current.srcObject = stream
      setMode('webcam')
    } catch (e) {
      setError('Could not access webcam. Please allow camera permissions.')
    }
  }

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
    }
    setMode('upload')
  }

  const captureFrame = () => {
    const canvas = canvasRef.current
    const video = videoRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob(blob => {
      const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' })
      handleFile(file)
      stopWebcam()
    }, 'image/jpeg', 0.95)
  }

  const getConfidenceColor = (conf) => {
    if (conf >= 0.7) return CONFIDENCE_COLORS.high
    if (conf >= 0.5) return CONFIDENCE_COLORS.medium
    return CONFIDENCE_COLORS.low
  }

  const getConfidenceLabel = (conf) => {
    if (conf >= 0.7) return 'High'
    if (conf >= 0.5) return 'Medium'
    return 'Low'
  }

  // Group detections by class
  const grouped = detections?.detections?.reduce((acc, d) => {
    acc[d.label] = (acc[d.label] || 0) + 1
    return acc
  }, {})

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 36 }}>🎯</span>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>Object Detection & Tracking</h1>
            <p style={{ color: '#9090b0', fontSize: 14 }}>Task 4 — YOLOv8 + OpenCV · 80 Object Classes · Real-time Processing</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Main panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Mode switcher */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ id: 'upload', icon: '📤', label: 'Upload Image' }, { id: 'webcam', icon: '📷', label: 'Webcam Capture' }].map(m => (
              <button
                key={m.id}
                onClick={() => m.id === 'webcam' ? startWebcam() : stopWebcam()}
                style={{
                  background: mode === m.id ? 'rgba(6,182,212,0.15)' : 'transparent',
                  border: `1px solid ${mode === m.id ? 'rgba(6,182,212,0.4)' : '#2a2a3a'}`,
                  color: mode === m.id ? '#06b6d4' : '#9090b0',
                  padding: '9px 18px', borderRadius: 10, cursor: 'pointer',
                  fontFamily: 'Space Grotesk, sans-serif', fontSize: 14, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 6
                }}
              >{m.icon} {m.label}</button>
            ))}
          </div>

          {/* Upload / Webcam area */}
          {mode === 'upload' ? (
            <div
              className="glass"
              style={{
                minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column', gap: 12, cursor: 'pointer', position: 'relative',
                border: '2px dashed #2a2a3a', overflow: 'hidden'
              }}
              onClick={() => !preview && fileRef.current.click()}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="upload" style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain', borderRadius: 8 }} />
                  <button
                    className="btn-ghost"
                    onClick={e => { e.stopPropagation(); setImage(null); setPreview(null); setDetections(null) }}
                    style={{ position: 'absolute', top: 12, right: 12 }}
                  >✕ Remove</button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 48 }}>🖼️</div>
                  <p style={{ color: '#9090b0', fontSize: 15 }}>Drop an image here or <span style={{ color: '#06b6d4' }}>browse</span></p>
                  <p style={{ color: '#505070', fontSize: 12 }}>JPEG, PNG, WebP — up to 10MB</p>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="glass" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              <video ref={videoRef} autoPlay playsInline style={{ width: '100%', maxHeight: 360, borderRadius: 8, background: '#000' }} />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={captureFrame}>📸 Capture Frame</button>
                <button className="btn-ghost" onClick={stopWebcam}>✕ Stop Camera</button>
              </div>
            </div>
          )}

          {/* Confidence slider */}
          <div className="glass" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <label style={{ fontSize: 14, fontWeight: 500 }}>Confidence Threshold</label>
              <span className="mono" style={{ color: '#06b6d4', fontWeight: 600 }}>{(confidence * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range" min="0.1" max="0.95" step="0.05"
              value={confidence}
              onChange={e => setConfidence(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#06b6d4' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#505070', marginTop: 4 }}>
              <span>Low (more detections)</span>
              <span>High (precise only)</span>
            </div>
          </div>

          {/* Detect button */}
          <button
            className="btn-primary"
            onClick={runDetection}
            disabled={loading || !image}
            style={{ padding: '14px', fontSize: 16, width: '100%', justifyContent: 'center' }}
          >
            {loading
              ? <><span className="spinner" style={{ width: 18, height: 18 }} /> Detecting Objects...</>
              : '🎯 Run Object Detection'}
          </button>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', color: '#fca5a5', fontSize: 13 }}>
              {error}
            </div>
          )}

          {/* Results */}
          {detections && (
            <div className="glass fade-in" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 18 }}>Detection Results</h3>
                <div style={{ display: 'flex', gap: 10 }}>
                  <span className="badge badge-green">{detections.count} Objects Found</span>
                  {detections.demo && <span className="badge badge-orange">Demo Mode</span>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {detections.detections?.map((det, i) => (
                  <div key={i} style={{
                    background: '#111118', border: '1px solid #2a2a3a',
                    borderRadius: 10, padding: '14px 16px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 8, height: 36, borderRadius: 4,
                        background: getConfidenceColor(det.confidence)
                      }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15, textTransform: 'capitalize' }}>{det.label}</div>
                        <div style={{ fontSize: 12, color: '#505070' }} className="mono">
                          [{det.bbox.map(v => Math.round(v)).join(', ')}]
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: getConfidenceColor(det.confidence), fontSize: 16 }}>
                        {(det.confidence * 100).toFixed(1)}%
                      </div>
                      <div style={{ fontSize: 12, color: '#505070' }}>{getConfidenceLabel(det.confidence)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Stats */}
          {detections && grouped && (
            <div className="glass fade-in" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>By Class</h3>
              {Object.entries(grouped).map(([label, count]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 14, textTransform: 'capitalize' }}>{label}</span>
                  <span className="badge badge-blue">{count}</span>
                </div>
              ))}
            </div>
          )}

          {/* YOLO info */}
          <div className="glass" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>YOLOv8 Info</h3>
            {[
              { label: 'Model', value: 'YOLOv8n' },
              { label: 'Classes', value: '80 COCO' },
              { label: 'Framework', value: 'PyTorch' },
              { label: 'Backend', value: 'FastAPI' },
              { label: 'Tracking', value: 'ByteTrack' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#9090b0' }}>{item.label}</span>
                <span className="mono" style={{ color: '#06b6d4' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* COCO class list */}
          <div className="glass" style={{ padding: 20, maxHeight: 280, overflowY: 'auto' }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Detectable Classes</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {YOLO_CLASSES.map(cls => (
                <span key={cls} style={{
                  fontSize: 10, background: '#111118', border: '1px solid #2a2a3a',
                  borderRadius: 6, padding: '3px 8px', color: '#9090b0'
                }}>{cls}</span>
              ))}
            </div>
          </div>

          {/* How it works */}
          <div className="glass" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#9090b0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Pipeline</h3>
            {[
              'Upload image / Webcam capture',
              'FastAPI receives & preprocesses frame',
              'YOLOv8 runs inference (PyTorch)',
              'Bounding boxes + labels extracted',
              'ByteTrack assigns tracking IDs',
              'Results returned as JSON',
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                <span className="mono" style={{ color: '#06b6d4', fontSize: 12, minWidth: 20 }}>0{i + 1}</span>
                <span style={{ fontSize: 12, color: '#9090b0', lineHeight: 1.5 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
