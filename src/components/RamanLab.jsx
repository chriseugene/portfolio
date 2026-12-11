/* ─────────────────────────────────────────────────────────
   RamanLab — "Lab Bench" interactive Raman spectrum viewer
   Pick a sample → the spectrum sweeps in like a detector read.
   Graphene & MoS₂ have a layer slider; the readout shows how
   layer count is actually identified from the spectrum.
   Drag on the plot to zoom, double-click to reset.

   Spectra are simulated: sums of Lorentzians at literature
   peak positions (532 nm excitation, on SiO₂/Si substrate).
───────────────────────────────────────────────────────── */
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Flake from './Flake'
import SemViewer, { SEM_IMAGES, semSrc } from './SemViewer'

const X_MIN = 80
const X_MAX = 3000
const LAYER_LABELS = ['1L', '2L', '3L', '4L', 'Bulk']

/* ── Samples ─────────────────────────────────────────── */
const SAMPLES = [
  {
    id: 'mos2', name: 'MoS₂', sub: 'transition-metal dichalcogenide', icon: '⬡', color: '#7c3aed',
    layered: true, fit: [340, 480],
    peaks(n) {
      const E = [384.5, 383.3, 382.7, 382.3, 382.0][n - 1]
      const A = [403.0, 404.9, 405.9, 406.5, 407.8][n - 1]
      const si = [2.0, 1.5, 1.1, 0.85, 0.08][n - 1]
      return [
        { pos: E, amp: 0.55, w: 4.5, label: 'E¹₂g' },
        { pos: A, amp: 1.0, w: 5.0, label: 'A₁g' },
        { pos: 452, amp: 0.1, w: 18, label: '2LA(M)' },
        { pos: 520.7, amp: si, w: 3.6, label: 'Si', substrate: true },
        { pos: 960, amp: si * 0.06, w: 45 },
      ]
    },
    readout(n) {
      const p = this.peaks(n)
      const d = (p[1].pos - p[0].pos).toFixed(1)
      const guess = d < 20 ? 'monolayer' : d < 22.5 ? 'bilayer' : d < 24 ? 'trilayer' : d < 25 ? 'few-layer' : 'bulk'
      return {
        metric: 'Δω = A₁g − E¹₂g', value: `${d} cm⁻¹`, verdict: guess,
        note: 'As layers stack, A₁g stiffens (blue-shifts) and E¹₂g softens, so the gap between them grows. ~19 cm⁻¹ means a single layer; ~25 means bulk.',
      }
    },
  },
  {
    id: 'graphene', name: 'Graphene', sub: 'sp² carbon, one atom thick', icon: '◇', color: '#3b82f6',
    layered: true, defects: true, fit: [1200, 2900],
    peaks(n, defects) {
      const two = [
        { pos: 2679, w: 28, r: 2.6 }, { pos: 2690, w: 50, r: 1.1 }, { pos: 2700, w: 58, r: 0.75 },
        { pos: 2705, w: 62, r: 0.6 },
      ][n - 1]
      const si = [1.3, 0.9, 0.6, 0.4, 0.05][n - 1]
      const list = [
        { pos: 1582, amp: 1.0, w: 14, label: 'G' },
        { pos: 520.7, amp: si, w: 3.6, label: 'Si', substrate: true },
        { pos: 960, amp: si * 0.06, w: 45 },
      ]
      if (n === 5) {
        list.push({ pos: 2687, amp: 0.16, w: 40 })
        list.push({ pos: 2722, amp: 0.36, w: 40, label: '2D' })
      } else {
        list.push({ pos: two.pos, amp: two.r, w: two.w, label: '2D' })
      }
      if (defects) {
        list.push({ pos: 1350, amp: 0.55, w: 30, label: 'D' })
        list.push({ pos: 1620, amp: 0.16, w: 12, label: "D'" })
        list.push({ pos: 2945, amp: 0.12, w: 60, label: 'D+D′' })
      }
      return list
    },
    readout(n, defects) {
      const p = this.peaks(n, defects)
      const G = p.find(q => q.label === 'G').amp
      const D2 = p.filter(q => q.pos > 2600 && q.pos < 2800).reduce((m, q) => Math.max(m, q.amp), 0)
      const r = (D2 / G).toFixed(2)
      const guess = r > 2 ? 'monolayer' : r > 0.95 ? 'bilayer' : r > 0.5 ? 'few-layer' : 'graphite'
      return {
        metric: 'I(2D) / I(G)', value: r, verdict: defects ? `${guess}, defective` : guess,
        note: defects
          ? 'The D peak at ~1350 cm⁻¹ only appears when the lattice is broken (edges, vacancies, grain boundaries). I(D)/I(G) tracks defect density.'
          : 'A sharp, single 2D peak about 2–3× taller than G is the classic fingerprint of monolayer graphene. More layers broaden and weaken it.',
      }
    },
  },
  {
    id: 'zno', name: 'ZnO nanowires', sub: 'CVD-grown wurtzite', icon: '│', color: '#0ea5e9',
    fit: [80, 650],
    peaks() {
      return [
        { pos: 99, amp: 0.45, w: 3, label: 'E₂(low)' },
        { pos: 332, amp: 0.12, w: 18, label: 'E₂H−E₂L' },
        { pos: 380, amp: 0.09, w: 8, label: 'A₁(TO)' },
        { pos: 437, amp: 1.0, w: 7, label: 'E₂(high)' },
        { pos: 520.7, amp: 0.7, w: 3.6, label: 'Si', substrate: true },
        { pos: 583, amp: 0.07, w: 14, label: 'E₁(LO)' },
        { pos: 1150, amp: 0.05, w: 60 },
      ]
    },
    readout() {
      return {
        metric: 'E₂(high) position', value: '437 cm⁻¹', verdict: 'good wurtzite crystal',
        note: 'A strong, narrow E₂(high) mode means well-ordered oxygen sublattice. A weak LO band near 580 cm⁻¹ suggests few oxygen vacancies.',
      }
    },
  },
  {
    id: 'si', name: 'Silicon wafer', sub: 'the reference everyone calibrates to', icon: '▢', color: '#68635a',
    fit: [450, 600],
    peaks() {
      return [
        { pos: 300, amp: 0.05, w: 30, label: '2TA' },
        { pos: 520.7, amp: 1.0, w: 3.6, label: 'Si (LO/TO)' },
        { pos: 960, amp: 0.07, w: 45, label: '2TO' },
      ]
    },
    readout() {
      return {
        metric: 'Peak position', value: '520.7 cm⁻¹', verdict: 'unstrained Si',
        note: 'Every Raman session starts here. If this peak drifts, the instrument needs calibration. Strain shifts it too: tensile pulls it lower.',
      }
    },
  },
  {
    id: 'diamond', name: 'Diamond', sub: 'sp³ carbon', icon: '◆', color: '#e75d0b',
    fit: [1250, 1420],
    peaks() {
      return [{ pos: 1332, amp: 1.0, w: 3, label: 'sp³ C–C' }]
    },
    readout() {
      return {
        metric: 'Peak position', value: '1332 cm⁻¹', verdict: 'sp³ carbon',
        note: 'Same element as graphene, completely different spectrum. One sharp line from the stiff 3D bond network, no G or 2D peaks at all.',
      }
    },
  },
]

/* ── Signal model ────────────────────────────────────── */
const lorentz = (x, p) => p.amp / (1 + ((x - p.pos) / (p.w / 2)) ** 2)

// deterministic per-wavenumber noise so zooming doesn't reshuffle it
function hashNoise(x, seed) {
  let h = Math.imul((Math.round(x * 4) + 1) ^ (seed * 2654435761), 2246822519)
  h = Math.imul(h ^ (h >>> 13), 3266489917)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296 - 0.5
}
const fluorescence = x => 0.06 + 0.09 * Math.exp(-(((x - 1900) / 1300) ** 2))

function buildSpectrum(peaks, [a, b], noisy, seed, N = 900) {
  const pts = []
  for (let i = 0; i < N; i++) {
    const x = a + ((b - a) * i) / (N - 1)
    let y = 0
    for (const p of peaks) y += lorentz(x, p)
    if (noisy) y += fluorescence(x) + hashNoise(x, seed) * 0.035
    pts.push([x, y])
  }
  return pts
}

/* ── Plot geometry ───────────────────────────────────── */
const ML = 52, MR = 18, MT = 26, MB = 42

function niceTicks(a, b, count = 7) {
  const span = b - a
  const raw = span / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw)
  const out = []
  for (let t = Math.ceil(a / step) * step; t <= b; t += step) out.push(Math.round(t * 100) / 100)
  return out
}

/* ── Mystery-sample game ─────────────────────────────── */
const MYSTERIES = [
  { id: 'mos2', layers: 1, name: 'Monolayer MoS₂', hint: 'Zoom in around 380–410 cm⁻¹ and measure the gap between the two peaks.' },
  { id: 'mos2', layers: 2, name: 'Bilayer MoS₂', hint: 'Two close peaks near 400 cm⁻¹. Is their gap closer to 19 or to 22?' },
  { id: 'mos2', layers: 5, name: 'Bulk MoS₂', hint: 'Notice how weak the Si substrate peak is. Light is not getting through.' },
  { id: 'graphene', layers: 1, name: 'Monolayer graphene', hint: 'Compare the peak near 2700 with the one near 1580. Which is taller?' },
  { id: 'graphene', layers: 2, name: 'Bilayer graphene', hint: 'The 2D peak is about as tall as G, and noticeably wider.' },
  { id: 'graphene', layers: 5, name: 'Graphite', hint: 'The 2D band is short and lumpy, and the substrate has nearly vanished.' },
  { id: 'graphene', layers: 1, defects: true, name: 'Defective graphene', hint: 'There is a peak near 1350 that perfect graphene would never show.' },
  { id: 'zno', name: 'ZnO nanowires', hint: 'Look for a sharp peak in the low 400s and a tiny one near 100.' },
  { id: 'si', name: 'Silicon wafer', hint: 'One giant peak at 520. Every lab calibrates with this one.' },
  { id: 'diamond', name: 'Diamond', hint: 'A single needle-sharp line, but not where silicon sits.' },
]
const CHEERS = ['Nailed it! ⬡', 'You read spectra like a pro.', 'Correct! Grad school is calling.', 'Yes! That peak never lied.', 'Spot on. I am impressed.']
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1])

function newMystery(prev) {
  let m
  do m = MYSTERIES[Math.floor(Math.random() * MYSTERIES.length)]
  while (prev && m.name === prev.name)
  const others = shuffle(MYSTERIES.filter(o => o.name !== m.name)).slice(0, 3)
  return { ...m, options: shuffle([m, ...others]).map(o => o.name) }
}

const readBest = () => { try { return Number(localStorage.getItem('rl-best') || 0) } catch { return 0 } }
const saveBest = v => { try { localStorage.setItem('rl-best', String(v)) } catch { /* private mode */ } }

/* ── Ambient floating hexagons ───────────────────────── */
const HEXES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 100, top: (i * 53) % 100, size: 18 + ((i * 7) % 38),
  dur: 14 + (i % 5) * 4, delay: -(i * 1.7), op: 0.05 + (i % 4) * 0.025,
}))

/* ── Confetti burst ──────────────────────────────────── */
function Burst({ id }) {
  const bits = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    a: (i / 22) * Math.PI * 2 + Math.random() * 0.3, d: 70 + Math.random() * 90,
    c: ['#e75d0b', '#ffd166', '#4ade80', '#7c3aed', '#3b82f6'][i % 5], r: Math.random() * 360, s: 6 + Math.random() * 6,
  })), [])
  return (
    <div key={id} style={{ position: 'absolute', left: '50%', top: '40%', pointerEvents: 'none', zIndex: 5 }}>
      {bits.map((b, i) => (
        <motion.span key={i}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: Math.cos(b.a) * b.d, y: Math.sin(b.a) * b.d + 60, opacity: 0, rotate: b.r, scale: 1 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{ position: 'absolute', width: b.s, height: b.s, background: b.c, clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)' }} />
      ))}
    </div>
  )
}

export default function RamanLab() {
  const [mode, setMode] = useState('explore')
  const [sampleId, setSampleId] = useState('mos2')
  const [layers, setLayers] = useState(1)
  const [defects, setDefects] = useState(false)
  const [noisy, setNoisy] = useState(true)
  const [range, setRange] = useState([X_MIN, X_MAX])
  const [seed, setSeed] = useState(7)
  const [scanKey, setScanKey] = useState(0)
  const [hoverX, setHoverX] = useState(null)
  const [drag, setDrag] = useState(null)
  const svgRef = useRef(null)

  // game state
  const [mystery, setMystery] = useState(null)
  const [guess, setGuess] = useState(null)
  const [hinted, setHinted] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(readBest)
  const [burst, setBurst] = useState(0)
  const [say, setSay] = useState(null)
  const [semId, setSemId] = useState('co_2')

  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const on = () => setCompact(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const W = compact ? 440 : 800, H = compact ? 330 : 340
  const PW = W - ML - MR, PH = H - MT - MB
  const fs = compact ? 15 : 11

  const playing = mode === 'mystery' && mystery
  const answered = playing && guess != null
  const hideLabels = playing && !answered && !hinted
  const sample = SAMPLES.find(s => s.id === sampleId)
  const peaks = useMemo(() => sample.peaks(layers, defects), [sample, layers, defects])
  const readout = sample.readout(layers, defects)

  const pts = useMemo(() => buildSpectrum(peaks, range, noisy, seed, compact ? 600 : 900), [peaks, range, noisy, seed, compact])
  const yMax = Math.max(...pts.map(p => p[1])) * 1.12 || 1

  const sx = x => ML + ((x - range[0]) / (range[1] - range[0])) * PW
  const sy = y => MT + PH - (y / yMax) * PH
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join('')
  const area = `${path}L${sx(range[1])},${MT + PH}L${sx(range[0])},${MT + PH}Z`

  const labelled = hideLabels ? [] : peaks
    .filter(p => p.label && p.pos >= range[0] && p.pos <= range[1])
    .map(p => {
      let y = 0
      for (const q of peaks) y += lorentz(p.pos, q)
      if (noisy) y += fluorescence(p.pos)
      return { ...p, top: y }
    })
    .filter(p => p.top / yMax > 0.08)
    .sort((a, b) => b.top - a.top)
    .reduce((kept, p) => {
      const clash = kept.some(k => Math.abs(sx(k.pos) - sx(p.pos)) < (compact ? 44 : 52))
      return clash ? kept : [...kept, p]
    }, [])

  function load(id, n = 1, d = false) {
    setSampleId(id); setLayers(n); setDefects(d)
    setRange([X_MIN, X_MAX]); setSeed(s => s + 1); setScanKey(k => k + 1)
  }
  function pick(id) {
    if (mode !== 'explore') return
    load(id)
    setSay(null)
  }
  function acquire() { setSeed(s => s + 1); setScanKey(k => k + 1) }

  function nextMystery() {
    const m = newMystery(mystery)
    setMystery(m); setGuess(null); setHinted(false)
    load(m.id, m.layers ?? 1, !!m.defects)
    setSay({ text: 'Mystery sample loaded. What am I looking at? 🤔', mood: 'think' })
  }
  function switchMode(m) {
    setMode(m)
    if (m === 'mystery') { nextMystery() }
    else if (m === 'sem') { setMystery(null); setGuess(null); setSay({ text: "These are REAL. Chris grew this ZnO at 940 °C and imaged it himself. 🔬", mood: 'wow' }) }
    else { setMystery(null); setGuess(null); setSay(null); load('mos2') }
  }
  function answer(name) {
    if (answered) return
    setGuess(name)
    if (name === mystery.name) {
      const s = streak + 1
      setStreak(s); setScore(v => v + (hinted ? 5 : 10)); setBurst(b => b + 1)
      if (s > best) { setBest(s); saveBest(s) }
      setSay({ text: s >= 3 ? `${s} in a row! You're on fire 🔥` : CHEERS[Math.floor(Math.random() * CHEERS.length)], mood: 'wow' })
    } else {
      setStreak(0)
      setSay({ text: `Not quite! That was ${mystery.name}. Check the analysis below.`, mood: 'think' })
    }
  }
  function hint() {
    setHinted(true)
    setSay({ text: mystery.hint, mood: 'happy' })
  }

  function toData(e) {
    const r = svgRef.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const clamped = Math.min(Math.max(px, ML), ML + PW)
    return range[0] + ((clamped - ML) / PW) * (range[1] - range[0])
  }
  function onDown(e) { setDrag({ a: toData(e), b: toData(e) }) }
  function onMove(e) {
    const x = toData(e)
    setHoverX(x)
    if (drag) setDrag(d => ({ ...d, b: x }))
  }
  function onUp() {
    if (drag) {
      const lo = Math.min(drag.a, drag.b), hi = Math.max(drag.a, drag.b)
      if (hi - lo > (range[1] - range[0]) * 0.02) setRange([lo, hi])
    }
    setDrag(null)
  }

  const hoverY = hoverX != null ? pts.reduce((b, p) => (Math.abs(p[0] - hoverX) < Math.abs(b[0] - hoverX) ? p : b), pts[0]) : null
  const nearPeak = hoverX != null ? labelled.find(p => Math.abs(p.pos - hoverX) < Math.max(p.w * 1.5, (range[1] - range[0]) * 0.012)) : null
  const zoomed = range[0] !== X_MIN || range[1] !== X_MAX
  const fit = playing && !answered ? [Math.max(X_MIN, range[0]), range[1]] : sample.fit

  const flakeSay = say ?? {
    text: readout.verdict.startsWith('mono') ? 'Ooh, a monolayer. My favourite kind of thin. ✨' : `That's ${sample.name}. Hover a peak, or try the Mystery Sample game!`,
    mood: readout.verdict.startsWith('mono') ? 'wow' : 'happy',
  }

  const chip = active => ({
    padding: '7px 13px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
    border: `1.5px solid ${active ? '#e75d0b' : 'rgba(255,255,255,0.10)'}`,
    background: active ? 'rgba(231,93,11,0.16)' : '#231d17', color: active ? '#ff8a3d' : '#cfc8bd',
    transition: 'all 0.18s',
  })

  return (
    <section id="lab" style={{ background: '#110e0b', padding: '90px 24px 80px', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        #lab { background-image:
          radial-gradient(ellipse at 50% 30%, rgba(231,93,11,0.10), transparent 60%),
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 100% 100%, 40px 40px, 40px 40px; }
        @keyframes rlDrift { 0% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-40px) rotate(30deg); } 100% { transform: translateY(0) rotate(60deg); } }
        @keyframes rlLaser { 0%,100% { box-shadow: 0 0 6px #4ade80, 0 0 14px rgba(74,222,128,0.5); } 50% { box-shadow: 0 0 10px #4ade80, 0 0 26px rgba(74,222,128,0.85); } }
        .rl-body { display: flex; background: #1a1510; }
        .rl-side { width: 196px; flex-shrink: 0; border-right: 1px solid rgba(255,255,255,0.07); padding: 16px 12px; background: #16120e; transition: opacity .25s; }
        .rl-side-list { display: flex; flex-direction: column; gap: 2px; }
        .rl-side-sub { display: block; }
        .rl-main { flex: 1; min-width: 0; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
        .rl-bottom { display: grid; grid-template-columns: 1.1fr 1fr; gap: 14px; }
        .rl-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .rl-plot { touch-action: none; user-select: none; cursor: crosshair; display: block; width: 100%; height: auto; }
        .rl-sample:hover:not(:disabled) { background: rgba(255,255,255,0.05) !important; }
        .rl-opt { transition: transform .15s, border-color .15s, background .15s; }
        .rl-opt:hover:not(:disabled) { transform: translateY(-2px); border-color: #e75d0b !important; }
        .rl-laser { animation: rlLaser 1.6s ease-in-out infinite; }
        @media (max-width: 760px) {
          .rl-body { flex-direction: column; }
          .rl-side { width: auto; border-right: none; border-bottom: 1px solid rgba(255,255,255,0.07); padding: 12px; }
          .rl-side-list { flex-direction: row; flex-wrap: wrap; gap: 6px; }
          .rl-sem-list { flex-wrap: nowrap; overflow-x: auto; }
          .rl-sem-list span { white-space: nowrap; }
          .rl-tab { padding: 7px 11px !important; font-size: 12px !important; }
          .rl-side-sub, .rl-side-head { display: none; }
          .rl-main { padding: 12px; }
          .rl-bottom, .rl-options { grid-template-columns: 1fr; }
          .rl-flake-wrap { position: static !important; justify-content: flex-start !important; margin-bottom: 10px; }
        }
      `}</style>

      {/* drifting lattice flakes */}
      {HEXES.map((h, i) => (
        <span key={i} aria-hidden style={{
          position: 'absolute', left: `${h.left}%`, top: `${h.top}%`, width: h.size, height: h.size * 0.88,
          border: '1.5px solid #e75d0b', opacity: h.op, pointerEvents: 'none',
          clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', background: 'rgba(231,93,11,0.25)',
          animation: `rlDrift ${h.dur}s ease-in-out ${h.delay}s infinite`,
        }} />
      ))}

      <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative' }}>
        <p style={{ fontFamily: "'Architects Daughter', cursive", color: '#ff8a3d', textAlign: 'center', fontSize: '13px', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Lab bench
        </p>
        <h2 style={{ textAlign: 'center', fontWeight: 900, fontSize: 'clamp(26px, 4vw, 44px)', textTransform: 'uppercase', color: '#f5efe7', marginBottom: '12px', letterSpacing: '-0.01em' }}>
          Play with a <span style={{ color: '#ff8a3d', textShadow: '0 0 24px rgba(231,93,11,0.55)' }}>Raman spectrum</span>
        </h2>
        <p style={{ textAlign: 'center', color: '#a39d94', fontSize: '15px', maxWidth: '640px', margin: '0 auto 34px', lineHeight: 1.6 }}>
          Raman spectroscopy is how I identify 2D materials and count their layers. Explore the samples, then see if you can beat Flake's Mystery Sample challenge.
        </p>

        {/* Flake + speech bubble */}
        <div className="rl-flake-wrap" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', gap: 10, marginBottom: -6, position: 'relative', zIndex: 3, paddingRight: 18 }}>
          <AnimatePresence mode="wait">
            <motion.div key={flakeSay.text}
              initial={{ opacity: 0, y: 8, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              style={{ background: '#fff', border: '2px solid #544f47', borderRadius: 14, padding: '9px 14px', maxWidth: 300, marginBottom: 34, position: 'relative', boxShadow: '3px 4px 0 rgba(0,0,0,0.45)' }}>
              <p style={{ fontFamily: "'Architects Daughter', cursive", fontSize: 13, color: '#3d3832', margin: 0, lineHeight: 1.5 }}>{flakeSay.text}</p>
              <span style={{ position: 'absolute', right: -12, bottom: 14, width: 0, height: 0, borderTop: '8px solid transparent', borderBottom: '8px solid transparent', borderLeft: '12px solid #544f47' }} />
              <span style={{ position: 'absolute', right: -8, bottom: 15, width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderLeft: '10px solid #fff' }} />
            </motion.div>
          </AnimatePresence>
          <motion.div key={`f-${burst}`} animate={burst ? { y: [0, -26, 0, -10, 0] } : {}} transition={{ duration: 0.7 }} style={{ position: 'relative' }}>
            <Flake size={84} mood={flakeSay.mood} wave={mode === 'explore' && !say} style={{ filter: 'drop-shadow(0 0 18px rgba(231,93,11,0.45))' }} />
            <AnimatePresence>{burst > 0 && <Burst key={burst} id={burst} />}</AnimatePresence>
          </motion.div>
        </div>

        {/* Instrument window */}
        <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.06), 0 0 60px rgba(231,93,11,0.12)', position: 'relative', zIndex: 1 }}>
          <div style={{ background: '#231d17', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '11px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#febc2e' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c840' }} />
            <div style={{ flex: 1, textAlign: 'center', fontSize: '12px', color: '#8a8378', fontWeight: 600 }}>
              RamanScope <span style={{ opacity: 0.4 }}>/</span>{' '}
              <span style={{ color: playing && !answered ? '#ffd166' : sample.color === '#68635a' ? '#cfc8bd' : sample.color, filter: 'brightness(1.3)' }}>
                {mode === 'sem' ? `SEM · ZnO / ${SEM_IMAGES.find(i => i.id === semId).title}` : playing && !answered ? 'Sample ???' : playing ? mystery.name : sample.name}
              </span>
            </div>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#4ade80', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="rl-laser" style={{ width: 7, height: 7, borderRadius: '50%', background: mode === 'sem' ? '#7dd3fc' : '#4ade80', display: 'inline-block' }} />
              {mode === 'sem' ? 'e⁻ beam' : '532 nm'}
            </span>
          </div>

          <div className="rl-body">
            {/* Sample tray */}
            {mode === 'sem' ? (
            <div className="rl-side">
              <p className="rl-side-head" style={{ fontSize: '10px', color: '#6b655d', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700, margin: '0 0 8px 8px' }}>
                Image library
              </p>
              <div className="rl-side-list rl-sem-list">
                {SEM_IMAGES.map(im => {
                  const on = im.id === semId
                  return (
                    <button key={im.id} className="rl-sample" onClick={() => { setSemId(im.id); setSay(null) }}
                      style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '5px 7px', borderRadius: 9, border: 'none', cursor: 'pointer', textAlign: 'left', background: on ? 'rgba(231,93,11,0.16)' : 'transparent' }}>
                      <img src={semSrc(im.id)} alt="" loading="lazy" style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 6, border: `1.5px solid ${on ? '#e75d0b' : 'rgba(255,255,255,0.1)'}`, flexShrink: 0 }} />
                      <span>
                        <span style={{ display: 'block', fontSize: 13, fontWeight: on ? 700 : 600, color: on ? '#ff8a3d' : '#d9d2c8' }}>{im.title}</span>
                        <span className="rl-side-sub" style={{ fontSize: 10.5, color: '#7d776e' }}>{im.cat === 'Co' ? 'cobalt catalyst' : 'iron catalyst'}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            ) : (
            <div className="rl-side" style={{ opacity: mode === 'mystery' ? 0.45 : 1 }}>
              <p className="rl-side-head" style={{ fontSize: '10px', color: '#6b655d', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700, margin: '0 0 8px 8px' }}>
                {mode === 'mystery' ? 'Tray locked 🔒' : 'Sample tray'}
              </p>
              <div className="rl-side-list">
                {SAMPLES.map(s => {
                  const on = mode === 'explore' && s.id === sampleId
                  return (
                    <button key={s.id} className="rl-sample" onClick={() => pick(s.id)} disabled={mode !== 'explore'}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '9px', padding: '7px 9px', borderRadius: '9px',
                        border: 'none', cursor: mode === 'explore' ? 'pointer' : 'not-allowed', textAlign: 'left', transition: 'all 0.18s',
                        background: on ? 'rgba(231,93,11,0.16)' : 'transparent',
                      }}>
                      <span style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, display: 'grid', placeItems: 'center', fontSize: 12, color: '#fff', background: s.color, boxShadow: on ? `0 0 12px ${s.color}` : 'none' }}>{s.icon}</span>
                      <span>
                        <span style={{ display: 'block', fontSize: 13, fontWeight: on ? 700 : 600, color: on ? '#ff8a3d' : '#d9d2c8' }}>{s.name}</span>
                        <span className="rl-side-sub" style={{ fontSize: 10.5, color: '#7d776e', lineHeight: 1.35, marginTop: 1 }}>{s.sub}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            )}

            <div className="rl-main">
              {/* Mode switch + scoreboard */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, justifyContent: 'space-between' }}>
                <div style={{ display: 'inline-flex', background: '#120f0c', borderRadius: 999, padding: 4, border: '1px solid rgba(255,255,255,0.08)' }}>
                  {[['explore', '🔬 Explore'], ['mystery', '🎲 Mystery'], ['sem', '🔭 Real SEM']].map(([m, l]) => (
                    <button key={m} className="rl-tab" onClick={() => switchMode(m)} style={{
                      position: 'relative', border: 'none', background: 'transparent', cursor: 'pointer', padding: '7px 16px', borderRadius: 999, whiteSpace: 'nowrap',
                      fontSize: 13, fontWeight: 700, color: mode === m ? '#fff' : '#8a8378', zIndex: 0,
                    }}>
                      {mode === m && <motion.span layoutId="rl-mode" transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        style={{ position: 'absolute', inset: 0, borderRadius: 999, background: '#e75d0b', boxShadow: '0 0 18px rgba(231,93,11,0.55)', zIndex: -1 }} />}
                      {l}
                    </button>
                  ))}
                </div>
                {mode === 'mystery' && (
                  <div style={{ display: 'flex', gap: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                    {[['score', score, '#ffd166'], ['streak', `${streak}🔥`, '#ff8a3d'], ['best', best, '#4ade80']].map(([k, v, c]) => (
                      <motion.span key={k + v} initial={{ scale: 1.25 }} animate={{ scale: 1 }}
                        style={{ background: '#120f0c', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '5px 10px', color: '#8a8378' }}>
                        {k} <b style={{ color: c }}>{v}</b>
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>

              {mode === 'sem' ? <SemViewer current={semId} /> : (<>
              {/* Plot */}
              <div style={{ background: '#0b0907', borderRadius: 12, padding: '6px 6px 2px', position: 'relative', border: '1px solid rgba(255,255,255,0.06)' }}>
                <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="rl-plot"
                  onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
                  onPointerLeave={() => { setHoverX(null); setDrag(null) }}
                  onDoubleClick={() => setRange([X_MIN, X_MAX])}
                  role="img" aria-label={`Simulated Raman spectrum${playing && !answered ? ' of a mystery sample' : ` of ${sample.name}`}`}>
                  <defs>
                    <linearGradient id="rl-fill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#e75d0b" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#e75d0b" stopOpacity="0" />
                    </linearGradient>
                    <clipPath id="rl-plotclip"><rect x={ML} y={MT - 20} width={PW} height={PH + 20} /></clipPath>
                    <clipPath id="rl-sweep">
                      <motion.rect key={scanKey} x={ML} y={0} height={H}
                        initial={{ width: 0 }} animate={{ width: PW }} transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1] }} />
                    </clipPath>
                  </defs>

                  {niceTicks(range[0], range[1], compact ? 4 : 7).map(t => (
                    <g key={t}>
                      <line x1={sx(t)} x2={sx(t)} y1={MT} y2={MT + PH} stroke="#fff" strokeOpacity="0.05" />
                      <text x={sx(t)} y={MT + PH + 18} textAnchor="middle" fontSize={fs} fill="#7d776e" fontFamily="JetBrains Mono, monospace">{t}</text>
                    </g>
                  ))}
                  {[0.25, 0.5, 0.75, 1].map(f => (
                    <line key={f} x1={ML} x2={ML + PW} y1={MT + PH - f * PH} y2={MT + PH - f * PH} stroke="#fff" strokeOpacity="0.04" />
                  ))}
                  <line x1={ML} x2={ML + PW} y1={MT + PH} y2={MT + PH} stroke="#fff" strokeOpacity="0.2" />
                  <text x={ML + PW / 2} y={H - 4} textAnchor="middle" fontSize={fs} fill="#7d776e" fontFamily="Bricolage Grotesque, sans-serif">Raman shift (cm⁻¹)</text>
                  <text transform={`translate(16 ${MT + PH / 2}) rotate(-90)`} textAnchor="middle" fontSize={fs} fill="#7d776e" fontFamily="Bricolage Grotesque, sans-serif">Intensity (a.u.)</text>

                  <g clipPath="url(#rl-plotclip)">
                    <g clipPath="url(#rl-sweep)">
                      <path d={area} fill="url(#rl-fill)" />
                      <path d={path} fill="none" stroke="#ff8a3d" strokeWidth="1.8" strokeLinejoin="round"
                        style={{ filter: 'drop-shadow(0 0 5px rgba(255,120,40,0.7))' }} />
                      {labelled.map(p => (
                        <g key={p.label + p.pos}>
                          <line x1={sx(p.pos)} x2={sx(p.pos)} y1={sy(p.top) - 4} y2={sy(p.top) - 12} stroke={p.substrate ? '#7d776e' : '#ffd166'} strokeWidth="1" />
                          <text x={sx(p.pos)} y={Math.max(sy(p.top) - 16, MT - 6)} textAnchor="middle" fontSize={fs} fontWeight="600"
                            fill={p.substrate ? '#7d776e' : '#ffd166'} fontFamily="Bricolage Grotesque, sans-serif">
                            {p.label}{p.substrate ? ' (substrate)' : ''}
                          </text>
                        </g>
                      ))}
                    </g>
                    {/* green 532 nm laser sweep */}
                    <motion.g key={`scan-${scanKey}`} initial={{ x: 0, opacity: 1 }} animate={{ x: PW, opacity: [1, 1, 0] }}
                      transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1] }}>
                      <rect x={ML - 14} y={MT} width="28" height={PH} fill="#4ade80" opacity="0.08" />
                      <line x1={ML} x2={ML} y1={MT} y2={MT + PH} stroke="#4ade80" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 6px #4ade80)' }} />
                    </motion.g>
                  </g>

                  {drag && Math.abs(drag.b - drag.a) > 0 && (
                    <rect x={sx(Math.min(drag.a, drag.b))} y={MT} width={Math.abs(sx(drag.b) - sx(drag.a))} height={PH}
                      fill="#ffd166" fillOpacity="0.1" stroke="#ffd166" strokeOpacity="0.5" strokeDasharray="4 3" />
                  )}

                  {hoverX != null && !drag && hoverY && (
                    <g pointerEvents="none">
                      <line x1={sx(hoverX)} x2={sx(hoverX)} y1={MT} y2={MT + PH} stroke="#fff" strokeOpacity="0.3" strokeDasharray="3 3" />
                      <circle cx={sx(hoverY[0])} cy={sy(hoverY[1])} r="3.5" fill="#ffd166" />
                      <g transform={`translate(${Math.min(sx(hoverX) + 10, ML + PW - 142)} ${MT + 6})`}>
                        <rect width="140" height={nearPeak ? 38 : 22} rx="6" fill="#231d17" stroke="#ffffff22" />
                        <text x="9" y="15" fontSize="11" fill="#f5efe7" fontFamily="JetBrains Mono, monospace">{hoverX.toFixed(1)} cm⁻¹</text>
                        {nearPeak && <text x="9" y="31" fontSize="11" fill="#ffd166" fontFamily="Bricolage Grotesque, sans-serif">peak: {nearPeak.label} @ {nearPeak.pos}</text>}
                      </g>
                    </g>
                  )}
                </svg>
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 14px' }}>
                {mode === 'explore' && sample.layered && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#cfc8bd', fontWeight: 600 }}>
                    Layers
                    <input type="range" min="1" max="5" step="1" value={layers}
                      onChange={e => { setLayers(Number(e.target.value)); setSay(null) }}
                      style={{ accentColor: '#e75d0b', width: 120 }} aria-label="Number of layers" />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#ff8a3d', minWidth: 34 }}>{LAYER_LABELS[layers - 1]}</span>
                  </label>
                )}
                {mode === 'explore' && sample.defects && (
                  <button style={chip(defects)} onClick={() => { setDefects(d => !d); setSay(null) }}>⚡ Add defects</button>
                )}
                <button style={chip(noisy)} onClick={() => setNoisy(n => !n)}>〰 Real-world noise</button>
                {!(playing && !answered) && (
                  <button style={chip(false)} onClick={() => setRange(zoomed ? [X_MIN, X_MAX] : fit)}>
                    {zoomed ? '↔ Full range' : '🔍 Zoom to peaks'}
                  </button>
                )}
                {playing && !answered && !hinted && (
                  <button style={chip(false)} onClick={hint}>💡 Hint (half points)</button>
                )}
                <button onClick={acquire} style={{ ...chip(true), background: '#e75d0b', color: '#fff', marginLeft: 'auto', boxShadow: '0 0 16px rgba(231,93,11,0.45)' }}>
                  ▶ Acquire
                </button>
              </div>
              <p style={{ fontFamily: "'Architects Daughter', cursive", fontSize: 12, color: '#6b655d', margin: '-4px 0 0' }}>
                drag across the plot to zoom · double-click to reset
              </p>

              {/* Guess options (mystery mode, before answering) */}
              {playing && !answered ? (
                <div className="rl-options">
                  {mystery.options.map((o, i) => (
                    <motion.button key={mystery.name + o} className="rl-opt" onClick={() => answer(o)}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.07 }}
                      style={{ textAlign: 'left', padding: '13px 16px', borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 700,
                        background: '#231d17', color: '#f5efe7', border: '1.5px solid rgba(255,255,255,0.10)' }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#ff8a3d', marginRight: 10 }}>{'ABCD'[i]}</span>{o}
                    </motion.button>
                  ))}
                </div>
              ) : (
                <>
                  {answered && (
                    <div className="rl-options">
                      {mystery.options.map((o, i) => {
                        const right = o === mystery.name, picked = o === guess
                        return (
                          <div key={o} style={{ padding: '13px 16px', borderRadius: 12, fontSize: 14, fontWeight: 700,
                            background: right ? 'rgba(74,222,128,0.14)' : picked ? 'rgba(255,95,87,0.14)' : '#1f1a15',
                            color: right ? '#4ade80' : picked ? '#ff7a72' : '#6b655d',
                            border: `1.5px solid ${right ? '#4ade80' : picked ? '#ff5f57' : 'rgba(255,255,255,0.06)'}` }}>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", marginRight: 10 }}>{right ? '✓' : picked ? '✗' : 'ABCD'[i]}</span>{o}
                          </div>
                        )
                      })}
                    </div>
                  )}
                  <div className="rl-bottom">
                    <AnimatePresence mode="wait">
                      <motion.div key={sampleId + layers + defects}
                        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}
                        style={{ background: '#231d17', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '14px 16px' }}>
                        <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7d776e', fontWeight: 700, margin: 0 }}>Analysis</p>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', margin: '6px 0 4px' }}>
                          <span style={{ fontSize: 13, color: '#a39d94' }}>{readout.metric}</span>
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 22, fontWeight: 700, color: '#ff8a3d', textShadow: '0 0 14px rgba(231,93,11,0.5)' }}>{readout.value}</span>
                        </div>
                        <span style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, color: '#f5efe7', background: `${sample.color}33`, border: `1px solid ${sample.color}88`, borderRadius: 999, padding: '2px 10px' }}>
                          → {readout.verdict}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                    <div style={{ background: '#2a2318', border: '1px solid rgba(255,209,102,0.15)', borderRadius: 12, padding: '14px 16px' }}>
                      <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#a3916a', fontWeight: 700, margin: 0 }}>Lab notes</p>
                      <p style={{ fontFamily: "'Architects Daughter', cursive", fontSize: 13.5, color: '#eadfc4', lineHeight: 1.55, margin: '6px 0 0' }}>
                        {readout.note}
                      </p>
                    </div>
                  </div>
                  {mode === 'explore' && sampleId === 'zno' && (
                    <button onClick={() => switchMode('sem')} style={{ ...chip(false), alignSelf: 'flex-start', color: '#7dd3fc', borderColor: 'rgba(125,211,252,0.4)' }}>
                      🔭 See my real ZnO under the SEM →
                    </button>
                  )}
                  {answered && (
                    <button onClick={nextMystery} style={{ ...chip(true), background: '#e75d0b', color: '#fff', alignSelf: 'flex-end', padding: '10px 20px', fontSize: 14, boxShadow: '0 0 18px rgba(231,93,11,0.5)' }}>
                      Next sample →
                    </button>
                  )}
                </>
              )}
              </>)}
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#6b655d', marginTop: 18 }}>
          {mode === 'sem' ? 'Real SEM images from my CVD work at Saint Louis University, July 2026.' : 'Simulated spectra built from literature peak positions (532 nm excitation, flakes on SiO₂/Si). Real measurements are messier, and more fun.'}
        </p>
      </div>
    </section>
  )
}
