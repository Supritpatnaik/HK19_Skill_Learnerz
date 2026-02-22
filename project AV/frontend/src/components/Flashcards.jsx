import { useState } from 'react'

export default function Flashcards({ cards }) {
    const [flipped, setFlipped] = useState({})

    const toggle = (i) => {
        setFlipped(prev => ({ ...prev, [i]: !prev[i] }))
    }

    const [allRevealed, setAllRevealed] = useState(false)

    const revealAll = () => {
        const all = {}
        cards.forEach((_, i) => { all[i] = true })
        setFlipped(all)
        setAllRevealed(true)
    }

    const resetAll = () => {
        setFlipped({})
        setAllRevealed(false)
    }

    return (
        <div>
            <div className="section-toolbar" style={{
                background: 'rgba(34,211,238,0.03)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '24px'
            }}>
                <span className="section-label" style={{ '--dot-color': '#22d3ee' }}>
                    {cards.length} Flashcards — Click any card to flip
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {allRevealed ? (
                        <button className="copy-btn" onClick={resetAll}>↺ Reset All</button>
                    ) : (
                        <button className="copy-btn" onClick={revealAll}>👁 Reveal All</button>
                    )}
                </div>
            </div>

            <div className="flashcards-grid">
                {cards.map((card, i) => (
                    <div
                        key={i}
                        className={`flashcard ${flipped[i] ? 'flipped' : ''}`}
                        onClick={() => toggle(i)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && toggle(i)}
                        aria-label={`Flashcard ${i + 1}: Click to reveal answer`}
                    >
                        <div className="flashcard-inner">
                            <div className="flashcard-front">
                                <div>
                                    <span className="card-number">Card {i + 1}</span>
                                    <span className="card-q-label" style={{ float: 'right' }}>Q</span>
                                </div>
                                <p className="card-question">{card.question}</p>
                                <span className="card-hint">Click to reveal answer →</span>
                            </div>
                            <div className="flashcard-back">
                                <div>
                                    <span className="card-number">Card {i + 1}</span>
                                    <span className="card-a-label" style={{ float: 'right' }}>A</span>
                                </div>
                                <p className="card-answer">{card.answer}</p>
                                <span className="card-hint">← Click to go back</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
