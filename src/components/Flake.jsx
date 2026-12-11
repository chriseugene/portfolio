/* ─────────────────────────────────────────────────────────
   Flake — the site mascot.
   A hexagonal 2D-crystal flake (think MoS₂ / graphene) with a
   honeycomb lattice body and a spark antenna. Original design.

   Props:
     size  — rendered width in px (height scales)
     mood  — 'happy' | 'wow' | 'think' | 'wink'
     wave  — wave the right arm
     look  — pupil offset { x, y } in px (-3..3), optional
───────────────────────────────────────────────────────── */
import { useId } from 'react'
import { motion } from 'framer-motion'

const ORANGE = '#e75d0b'
const ORANGE_DARK = '#b94806'
const INK = '#3d3832'

// Flat-top hexagon, centre (60,62), radius 44
const HEX = '104,62 82,100 38,100 16,62 38,24 82,24'

export default function Flake({ size = 120, mood = 'happy', wave = false, look, style, className }) {
  const uid = useId().replace(/:/g, '')
  const lattice = `flake-lattice-${uid}`
  const clip = `flake-clip-${uid}`
  const glow = `flake-glow-${uid}`

  const px = look?.x ?? (mood === 'think' ? 2.5 : 0)
  const py = look?.y ?? (mood === 'think' ? -2.5 : 0.5)

  const blink = {
    animate: { scaleY: [1, 1, 0.1, 1] },
    transition: { duration: 4.2, times: [0, 0.92, 0.96, 1], repeat: Infinity, ease: 'easeInOut' },
    style: { transformBox: 'fill-box', transformOrigin: 'center' },
  }

  return (
    <svg
      viewBox="0 0 120 132"
      width={size}
      height={size * 1.1}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Flake, a little hexagonal crystal mascot"
      style={{ overflow: 'visible', ...style }}
      className={className}
    >
      <defs>
        <pattern id={lattice} width="10.392" height="18" patternUnits="userSpaceOnUse" patternTransform="translate(3 2)">
          <path d="M0 3 L5.196 0 L10.392 3 L10.392 9 L5.196 12 L0 9 Z M5.196 12 L5.196 18"
            fill="none" stroke="#fff" strokeWidth="0.9" strokeOpacity="0.28" />
          <circle cx="5.196" cy="0" r="1.1" fill="#fff" fillOpacity="0.35" />
          <circle cx="5.196" cy="12" r="1.1" fill="#fff" fillOpacity="0.35" />
        </pattern>
        <clipPath id={clip}><polygon points={HEX} /></clipPath>
        <radialGradient id={glow}>
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Antenna */}
      <path d="M60 24 C60 16 64 12 66 8" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <motion.circle
        cx="66" cy="7" r="9" fill={`url(#${glow})`}
        animate={{ opacity: [0.35, 0.9, 0.35], scale: [0.85, 1.15, 0.85] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      <circle cx="66" cy="7" r="3.4" fill="#ffd166" stroke={INK} strokeWidth="1.6" />

      {/* Legs */}
      <path d="M46 99 L43 116" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M74 99 L77 116" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="40" cy="118" rx="7" ry="3.6" fill={INK} />
      <ellipse cx="80" cy="118" rx="7" ry="3.6" fill={INK} />

      {/* Left arm (relaxed) */}
      <path d="M18 66 Q8 74 7 86" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="7" cy="87.5" r="3.6" fill={INK} />

      {/* Right arm — waves, or rests on chin when thinking */}
      {mood === 'think' ? (
        <g>
          <path d="M102 66 Q96 86 76 84" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="74" cy="84" r="3.6" fill={INK} />
        </g>
      ) : (
        <motion.g
          animate={wave ? { rotate: [0, -22, 8, -22, 0] } : { rotate: 0 }}
          transition={wave ? { duration: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' } : {}}
          style={{ transformBox: 'view-box', transformOrigin: '102px 66px' }}
        >
          <path d={wave ? 'M102 66 Q114 56 116 42' : 'M102 66 Q112 74 113 86'} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx={wave ? 116 : 113} cy={wave ? 40.5 : 87.5} r="3.6" fill={INK} />
        </motion.g>
      )}

      {/* Body */}
      <polygon points={HEX} fill={ORANGE} stroke={ORANGE_DARK} strokeWidth="5" strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y="0" width="120" height="120" fill={`url(#${lattice})`} />
        {/* soft top highlight */}
        <ellipse cx="50" cy="34" rx="34" ry="12" fill="#fff" opacity="0.12" />
      </g>

      {/* Cheeks */}
      <ellipse cx="34" cy="70" rx="5.5" ry="3.4" fill="#ffb38a" opacity="0.85" />
      <ellipse cx="86" cy="70" rx="5.5" ry="3.4" fill="#ffb38a" opacity="0.85" />

      {/* Eyebrows (raised for wow) */}
      {mood === 'wow' && (
        <g stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M38 41 Q45 36 52 40" />
          <path d="M68 40 Q75 36 82 41" />
        </g>
      )}
      {mood === 'think' && (
        <g stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M39 45 Q45 43 52 45" />
          <path d="M68 43 Q75 39 82 43" />
        </g>
      )}

      {/* Eyes */}
      {mood === 'wink' ? (
        <path d="M39 56 Q45 51 52 56" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : (
        <motion.g {...blink}>
          <ellipse cx="45.5" cy="55" rx="8" ry={mood === 'wow' ? 9.5 : 8.5} fill="#fff" />
          <circle cx={45.5 + px} cy={55 + py} r="4.4" fill={INK} />
          <circle cx={47 + px} cy={53 + py} r="1.5" fill="#fff" />
        </motion.g>
      )}
      <motion.g {...blink}>
        <ellipse cx="74.5" cy="55" rx="8" ry={mood === 'wow' ? 9.5 : 8.5} fill="#fff" />
        <circle cx={74.5 + px} cy={55 + py} r="4.4" fill={INK} />
        <circle cx={76 + px} cy={53 + py} r="1.5" fill="#fff" />
      </motion.g>

      {/* Mouth */}
      {mood === 'happy' && <path d="M51 72 Q60 81 69 72" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
      {mood === 'wink' && <path d="M50 71 Q60 83 70 71 Z" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />}
      {mood === 'wow' && <ellipse cx="60" cy="76" rx="5.2" ry="6.4" fill={INK} />}
      {mood === 'think' && <path d="M52 74 Q60 79 67 72" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
    </svg>
  )
}
