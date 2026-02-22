import { useState, useRef } from 'react'
import './index.css'
import MindMap from './components/MindMap'
import Flashcards from './components/Flashcards'
import Loading from './components/Loading'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8002'

export default function App() {
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('mindmap')
  const inputRef = useRef(null)

  const generate = async (e) => {
    e?.preventDefault()
    const trimmed = topic.trim()
    if (!trimmed) return

    setLoading(true)
    setResult(null)
    setError('')
    setActiveTab('mindmap')

    try {
      const res = await fetch(`${API_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: trimmed }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Something went wrong.')
      }
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setResult(null)
    setTopic('')
    setError('')
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') generate()
  }

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="container">
          <div className="header-inner">
            <div className="logo-icon">🧠</div>
            <h1 className="header-title">LearnForge AI</h1>
            <span className="header-sub">Powered by Gemini</span>
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        {!result && !loading && (
          <>
            {/* HERO */}
            <section className="hero">
              <div className="container">
                <div className="hero-badge">AI Learning Engine</div>
                <h2 className="hero-title">
                  Master Any Topic<br />
                  <span>In Minutes</span>
                </h2>
                <p className="hero-desc">
                  Enter any topic and instantly receive a structured mind map
                  and active recall flashcards for fast mastery.
                </p>
              </div>
            </section>

            {/* INPUT */}
            <section className="input-section">
              <div className="container">
                <div className="input-wrapper">
                  <span className="input-icon">✦</span>
                  <input
                    ref={inputRef}
                    className="topic-input"
                    type="text"
                    placeholder="Enter any topic — e.g. Machine Learning, Photosynthesis..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={handleKey}
                    autoFocus
                    id="topic-input"
                  />
                  <button
                    className="generate-btn"
                    onClick={generate}
                    disabled={!topic.trim()}
                    id="generate-btn"
                  >
                    <span>Generate</span>
                    <span className="btn-icon">→</span>
                  </button>
                </div>

                {error && (
                  <div className="error-box" style={{ marginTop: '16px' }}>
                    ⚠️ {error}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* LOADING */}
        {loading && (
          <div className="container">
            <Loading />
          </div>
        )}

        {/* RESULTS */}
        {result && !loading && (
          <section className="results-section">
            <div className="container">
              <div className="results-header">
                <h2 className="results-topic">
                  Learning Package: <span>{result.topic}</span>
                </h2>
                <button className="new-topic-btn" onClick={reset}>
                  ← New Topic
                </button>
              </div>

              {/* TABS */}
              <div className="tabs">
                <button
                  id="tab-mindmap"
                  className={`tab-btn ${activeTab === 'mindmap' ? 'active' : ''}`}
                  onClick={() => setActiveTab('mindmap')}
                >
                  🗺 Mind Map
                </button>
                <button
                  id="tab-flashcards"
                  className={`tab-btn ${activeTab === 'flashcards' ? 'active' : ''}`}
                  onClick={() => setActiveTab('flashcards')}
                >
                  🃏 Flashcards
                  <span className="tab-count">{result.flashcards.length}</span>
                </button>
              </div>

              {/* CONTENT */}
              {activeTab === 'mindmap' && (
                <MindMap data={result.mind_map} />
              )}
              {activeTab === 'flashcards' && (
                <Flashcards cards={result.flashcards} />
              )}
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          LearnForge AI · Built with Gemini · Active Recall Engine
        </div>
      </footer>
    </div>
  )
}
