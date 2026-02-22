import { useState } from 'react'

// ── Colour palette for branches ──────────────────────────────────────────────
const PALETTE = [
    '#8b5cf6', '#22d3ee', '#ec4899', '#10b981',
    '#f59e0b', '#6366f1', '#ef4444', '#14b8a6', '#a855f7', '#0ea5e9',
]

// ── Per-depth visual config ──────────────────────────────────────────────────
const LEVELS = [
    { w: 170, h: 52, rx: 26, fs: 15, fw: 700 },  // 0 root
    { w: 130, h: 38, rx: 19, fs: 13, fw: 600 },  // 1 major
    { w: 110, h: 30, rx: 10, fs: 12, fw: 500 },  // 2 sub
    { w: 105, h: 26, rx: 7, fs: 11, fw: 400 },  // 3 leaf
]
const H_GAP = [230, 195, 165]   // horizontal gap per depth
const V_PAD = 16                 // extra vertical padding per node

function lvl(d) { return LEVELS[Math.min(d, 3)] }

// ── Measure how tall a subtree needs to be ──────────────────────────────────
function subtreeH(node, depth) {
    const { h } = lvl(depth)
    if (!node.children?.length) return h + V_PAD
    return Math.max(
        node.children.reduce((s, c) => s + subtreeH(c, depth + 1), 0),
        h + V_PAD,
    )
}

// ── Recursively assign (x,y) positions and collect nodes + edges ─────────────
let _id = 0
function layout(node, x, y, dir, depth, color, nodes, edges) {
    const id = ++_id
    const { w, h, rx, fs, fw } = lvl(depth)

    const fill =
        depth === 0 ? '#6d28d9'
            : depth === 1 ? color
                : depth === 2 ? color + '33'
                    : 'rgba(255,255,255,0.04)'

    const stroke =
        depth >= 2 ? color + '88' : 'none'

    const textColor =
        depth <= 1 ? '#ffffff' : '#e2e8f0'

    nodes.push({ id, x, y, w, h, rx, text: node.name, depth, fill, stroke, textColor, fs, fw, color })

    if (!node.children?.length) return

    const totalH = node.children.reduce((s, c) => s + subtreeH(c, depth + 1), 0)
    let curY = y - totalH / 2
    const childX = x + dir * H_GAP[Math.min(depth, 2)]

    for (const child of node.children) {
        const ch = subtreeH(child, depth + 1)
        const cy = curY + ch / 2
        edges.push({ x1: x, y1: y, x2: childX, y2: cy, color, depth })
        layout(child, childX, cy, dir, depth + 1, color, nodes, edges)
        curY += ch
    }
}

// ── Cubic bezier path helper ─────────────────────────────────────────────────
function path(x1, y1, x2, y2) {
    const mx = (x1 + x2) / 2
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`
}

// ── Word-wrap text to fit node width ────────────────────────────────────────
function wrap(text, maxCh) {
    if (text.length <= maxCh) return [text]
    const words = text.split(' ')
    const lines = []
    let cur = ''
    for (const w of words) {
        if ((cur + ' ' + w).trim().length <= maxCh) { cur = (cur + ' ' + w).trim() }
        else { if (cur) lines.push(cur); cur = w }
    }
    if (cur) lines.push(cur)
    return lines.slice(0, 3)
}

// ── Main component ───────────────────────────────────────────────────────────
export default function MindMap({ data }) {
    const [zoom, setZoom] = useState(1)

    if (!data || !data.name) return null

    _id = 0
    const nodes = []
    const edges = []

    const children = data.children || []
    const half = Math.ceil(children.length / 2)
    const right = children.slice(0, half)
    const left = children.slice(half)

    const rH = right.reduce((s, c) => s + subtreeH(c, 1), 0)
    const lH = left.reduce((s, c) => s + subtreeH(c, 1), 0)

    const svgW = 1500
    const svgH = Math.max(rH, lH, 500) + 140
    const cx = svgW / 2
    const cy = svgH / 2

    // Root
    const r0 = lvl(0)
    nodes.push({
        id: 0, x: cx, y: cy, w: r0.w, h: r0.h, rx: r0.rx, text: data.name,
        depth: 0, fill: '#6d28d9', stroke: 'none', textColor: '#fff', fs: r0.fs, fw: r0.fw, color: '#8b5cf6'
    })

    // Right branches
    let rY = cy - rH / 2
    right.forEach((child, i) => {
        const color = PALETTE[i % PALETTE.length]
        const ch = subtreeH(child, 1)
        const childY = rY + ch / 2
        edges.push({ x1: cx, y1: cy, x2: cx + H_GAP[0], y2: childY, color, depth: 0 })
        layout(child, cx + H_GAP[0], childY, 1, 1, color, nodes, edges)
        rY += ch
    })

    // Left branches
    let lY = cy - lH / 2
    left.forEach((child, i) => {
        const color = PALETTE[(i + half) % PALETTE.length]
        const ch = subtreeH(child, 1)
        const childY = lY + ch / 2
        edges.push({ x1: cx, y1: cy, x2: cx - H_GAP[0], y2: childY, color, depth: 0 })
        layout(child, cx - H_GAP[0], childY, -1, 1, color, nodes, edges)
        lY += ch
    })

    return (
        <div style={{
            background: '#07090f',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            overflow: 'hidden',
        }}>
            {/* Toolbar */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(139,92,246,0.04)',
            }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6', display: 'inline-block' }} />
                    Mind Map
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setZoom(z => Math.max(0.4, z - 0.1))}
                        style={btnStyle}>－ Zoom</button>
                    <button onClick={() => setZoom(1)}
                        style={btnStyle}>{Math.round(zoom * 100)}%</button>
                    <button onClick={() => setZoom(z => Math.min(2, z + 0.1))}
                        style={btnStyle}>＋ Zoom</button>
                </div>
            </div>

            {/* SVG Canvas */}
            <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '75vh', padding: '0' }}>
                <svg
                    width={svgW * zoom}
                    height={svgH * zoom}
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    style={{ display: 'block', minWidth: svgW * zoom }}
                >
                    {/* Background pattern */}
                    <defs>
                        <pattern id="dot" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                            <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.04)" />
                        </pattern>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>
                    <rect width={svgW} height={svgH} fill="url(#dot)" />

                    {/* Edges */}
                    {edges.map((e, i) => (
                        <path
                            key={i}
                            d={path(e.x1, e.y1, e.x2, e.y2)}
                            fill="none"
                            stroke={e.color}
                            strokeWidth={e.depth === 0 ? 2 : 1.5}
                            strokeOpacity={0.55}
                            strokeLinecap="round"
                        />
                    ))}

                    {/* Nodes */}
                    {nodes.map(n => {
                        const maxCh = n.depth <= 1 ? 14 : 16
                        const lines = wrap(n.text, maxCh)
                        const lineH = n.fs + 3
                        const textH = lines.length * lineH

                        return (
                            <g key={n.id} transform={`translate(${n.x},${n.y})`}>
                                {/* Glow halo for root + L1 */}
                                {n.depth <= 1 && (
                                    <ellipse
                                        rx={n.w / 2 + 8} ry={n.h / 2 + 8}
                                        fill={n.fill} opacity={0.18}
                                    />
                                )}
                                <rect
                                    x={-n.w / 2} y={-n.h / 2}
                                    width={n.w} height={n.h}
                                    rx={n.rx}
                                    fill={n.fill}
                                    stroke={n.stroke}
                                    strokeWidth={1}
                                />
                                {lines.map((line, li) => (
                                    <text
                                        key={li}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        y={(li - (lines.length - 1) / 2) * lineH}
                                        fontSize={n.fs}
                                        fontWeight={n.fw}
                                        fontFamily="Inter, system-ui, sans-serif"
                                        fill={n.textColor}
                                    >
                                        {line}
                                    </text>
                                ))}
                            </g>
                        )
                    })}
                </svg>
            </div>
        </div>
    )
}

const btnStyle = {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#94a3b8',
    padding: '6px 12px',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
}
