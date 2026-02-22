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

    if (!cards || cards.length === 0) return null;

    return (
        <div className="mt-8">
            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    {cards.length} Mastery Flashcards
                </span>
                <div className="flex gap-2">
                    {allRevealed ? (
                        <button className="text-xs font-bold text-gray-400 hover:text-white px-3 py-1 border border-white/10 rounded-lg transition-colors" onClick={resetAll}>↺ Reset All</button>
                    ) : (
                        <button className="text-xs font-bold text-gray-400 hover:text-white px-3 py-1 border border-white/10 rounded-lg transition-colors" onClick={revealAll}>👁 Reveal All</button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cards.map((card, i) => (
                    <div
                        key={i}
                        className={`flashcard h-[220px] ${flipped[i] ? 'flipped' : ''}`}
                        onClick={() => toggle(i)}
                    >
                        <div className="flashcard-inner">
                            <div className="flashcard-front bg-[#1a1c23] border border-white/10 rounded-3xl p-6 flex flex-col justify-between hover:border-amber-500/30 transition-colors">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider">Concept {i + 1}</span>
                                    <span className="text-[10px] font-black text-gray-600 uppercase">Input</span>
                                </div>
                                <p className="text-sm font-bold text-gray-100 leading-relaxed text-center flex-1 flex items-center justify-center">
                                    {card.question}
                                </p>
                                <span className="text-[10px] text-gray-500 text-center font-bold">Tap to flip →</span>
                            </div>
                            <div className="flashcard-back bg-amber-500 border border-amber-600 rounded-3xl p-6 flex flex-col justify-between">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider">Solution {i + 1}</span>
                                    <span className="text-[10px] font-black text-amber-900/40 uppercase">Recall</span>
                                </div>
                                <p className="text-sm font-black text-amber-950 leading-relaxed text-center flex-1 flex items-center justify-center">
                                    {card.answer}
                                </p>
                                <span className="text-[10px] text-amber-900/60 text-center font-bold">← Back to question</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
