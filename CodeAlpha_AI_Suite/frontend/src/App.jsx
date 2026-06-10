import { useState } from 'react'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import TranslatorPage from './pages/TranslatorPage'
import ChatbotPage from './pages/ChatbotPage'
import ObjectDetectionPage from './pages/ObjectDetectionPage'

export default function App() {
  const [page, setPage] = useState('home')

  return (
    <div className="bg-grid" style={{ minHeight: '100vh' }}>
      <Navbar page={page} setPage={setPage} />
      <main>
        {page === 'home' && <Landing setPage={setPage} />}
        {page === 'translator' && <TranslatorPage />}
        {page === 'chatbot' && <ChatbotPage />}
        {page === 'detector' && <ObjectDetectionPage />}
      </main>
    </div>
  )
}
