/* ─────────────────────────────────────────────────────────
   SemViewer — Chris's real SEM images (ZnO, CVD at 940 °C,
   Co vs Fe catalyst). Hover/drag a magnifier lens over them.
───────────────────────────────────────────────────────── */
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export const SEM_IMAGES = [
  { id: 'co_1', cat: 'Co', title: 'Co · 1', note: 'Film peeling off the substrate, with short rods bristling from the flake edges.' },
  { id: 'co_2', cat: 'Co', title: 'Co · 2', note: 'A dense tangle of wire-like ZnO growth. Look closely at how the strands cross.' },
  { id: 'fe_1', cat: 'Fe', title: 'Fe · 1', note: 'Fine faceted grains with one bright stray particle sitting on top.' },
  { id: 'fe_2', cat: 'Fe', title: 'Fe · 2', note: 'Uniform, tightly packed nanoscale grains across the whole field.' },
  { id: 'fe_3', cat: 'Fe', title: 'Fe · 3', note: 'Coarser islands merging into a continuous film.' },
  { id: 'fe_4', cat: 'Fe', title: 'Fe · 4', note: 'Scattered nanoparticles with a couple of elongated clusters.' },
  { id: 'fe_5', cat: 'Fe', title: 'Fe · 5', note: 'Very fine, dense texture. Hard to see without the lens.' },
  { id: 'fe_6', cat: 'Fe', title: 'Fe · 6', note: 'Sparse particles over a smooth film, with a darker patch in the middle.' },
]
export const semSrc = id => `/sem/zno-${id}.webp`

const LENS = 170, ZOOM = 2.6

export default function SemViewer({ current }) {
  const img = SEM_IMAGES.find(i => i.id === current) ?? SEM_IMAGES[0]
  const box = useRef(null)
  const [lens, setLens] = useState(null)

  function move(e) {
    const r = box.current.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    if (x < 0 || y < 0 || x > r.width || y > r.height) return setLens(null)
    setLens({ x, y, w: r.width, h: r.height })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div ref={box} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setLens(null)}
        style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#000', border: '1px solid rgba(255,255,255,0.08)', cursor: 'none', touchAction: 'none', aspectRatio: '1024 / 943' }}>
        <AnimatePresence mode="wait">
          <motion.img key={img.id} src={semSrc(img.id)} alt={`SEM image of CVD-grown ZnO, ${img.cat} catalyst, 10,000× magnification`}
            initial={{ opacity: 0, filter: 'blur(8px) brightness(2)' }} animate={{ opacity: 1, filter: 'blur(0px) brightness(1)' }} exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }} draggable={false}
            style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', userSelect: 'none' }} />
        </AnimatePresence>

        {/* electron-beam raster sweep on image change */}
        <motion.div key={`raster-${img.id}`} initial={{ top: '0%', opacity: 1 }} animate={{ top: '100%', opacity: [1, 1, 0] }} transition={{ duration: 0.9, ease: 'linear' }}
          style={{ position: 'absolute', left: 0, right: 0, height: 3, background: '#7dd3fc', boxShadow: '0 0 14px #7dd3fc, 0 0 30px rgba(125,211,252,0.6)', pointerEvents: 'none' }} />

        {/* chip */}
        <span style={{ position: 'absolute', left: 10, top: 10, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#7dd3fc', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(125,211,252,0.35)', borderRadius: 6, padding: '3px 8px' }}>
          LIVE · 10 kV · 10,000×
        </span>
        {!lens && (
          <span style={{ position: 'absolute', right: 10, top: 10, fontFamily: "'Architects Daughter', cursive", fontSize: 12, color: '#f5efe7', background: 'rgba(0,0,0,0.55)', borderRadius: 6, padding: '3px 9px' }}>
            🔍 hover to magnify
          </span>
        )}

        {/* magnifier lens */}
        {lens && (
          <div style={{
            position: 'absolute', left: lens.x - LENS / 2, top: lens.y - LENS / 2, width: LENS, height: LENS, borderRadius: '50%', pointerEvents: 'none',
            border: '3px solid #e75d0b', boxShadow: '0 0 0 2px rgba(0,0,0,0.6), 0 0 26px rgba(231,93,11,0.6)',
            backgroundImage: `url(${semSrc(img.id)})`, backgroundRepeat: 'no-repeat',
            backgroundSize: `${lens.w * ZOOM}px ${lens.h * ZOOM}px`,
            backgroundPosition: `${-(lens.x * ZOOM - LENS / 2)}px ${-(lens.y * ZOOM - LENS / 2)}px`,
          }}>
            <span style={{ position: 'absolute', left: '50%', top: '50%', width: 14, height: 1, background: '#ff8a3d', transform: 'translate(-50%,-50%)' }} />
            <span style={{ position: 'absolute', left: '50%', top: '50%', width: 1, height: 14, background: '#ff8a3d', transform: 'translate(-50%,-50%)' }} />
            <span style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#fff', background: 'rgba(0,0,0,0.65)', borderRadius: 4, padding: '1px 5px', whiteSpace: 'nowrap' }}>
              {(10000 * ZOOM).toLocaleString()}×
            </span>
          </div>
        )}
      </div>

      <div className="rl-bottom">
        <div style={{ background: '#231d17', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '14px 16px' }}>
          <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7d776e', fontWeight: 700, margin: 0 }}>Growth recipe</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 14px', marginTop: 8, fontSize: 13 }}>
            {[['Material', 'ZnO'], ['Method', 'CVD, long tube furnace'], ['Temp', '940 °C'], ['Catalyst', img.cat === 'Co' ? 'Cobalt (Co)' : 'Iron (Fe)'], ['Imaged', 'SEM · 10 kV · 10,000×']].map(([k, v]) => (
              <span key={k} style={{ display: 'contents' }}>
                <span style={{ color: '#7d776e' }}>{k}</span>
                <span style={{ color: '#f5efe7', fontFamily: k === 'Temp' || k === 'Imaged' ? "'JetBrains Mono', monospace" : 'inherit', fontSize: 12.5 }}>{v}</span>
              </span>
            ))}
          </div>
        </div>
        <div style={{ background: '#2a2318', border: '1px solid rgba(255,209,102,0.15)', borderRadius: 12, padding: '14px 16px' }}>
          <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#a3916a', fontWeight: 700, margin: 0 }}>What you're seeing · {img.title}</p>
          <p style={{ fontFamily: "'Architects Daughter', cursive", fontSize: 13.5, color: '#eadfc4', lineHeight: 1.55, margin: '6px 0 0' }}>{img.note}</p>
        </div>
      </div>
    </div>
  )
}
