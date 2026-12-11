/* ─────────────────────────────────────────────────────────
   TimeTracker — Flake keeps count of your visit
───────────────────────────────────────────────────────── */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Flake from './Flake'

const messages = [
  (t) => `You've been here ${t}… coincidence? I think NOT.`,
  (t) => `${t} of your life, dedicated to reading about Chris. Worth it? 👀`,
  (t) => `${t} in and still scrolling? You must be IMPRESSED.`,
  (t) => `That's ${t} on this page. Longer than most CVD warm-ups.`,
  (t) => `${t} here. A recruiter takes 7 seconds. You're doing great. 🏆`,
]

export default function TimeTracker() {
  const [seconds, setSeconds] = useState(0)
  const [msgIdx] = useState(() => Math.floor(Math.random() * messages.length))

  useEffect(() => {
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const timeDisplay = mins > 0 ? `${mins}m ${secs}s` : `${seconds}s`

  return (
    <div style={{ background: '#1a1510', paddingTop: '32px', position: 'relative' }}>
      <div style={{
        padding: '0 24px 0 0px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: '20px',
        flexWrap: 'wrap',
      }}>

        {/* Flake */}
        <div style={{ padding: '10px 0 26px 56px', flexShrink: 0 }}>
          <Flake size={150} mood="wow" style={{ filter: 'drop-shadow(0 0 22px rgba(231,93,11,0.35))' }} />
        </div>

        {/* Speech bubble */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, x: -12 }}
          whileInView={{ opacity: 1, scale: 1, x: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ delay: 0.65, type: 'spring', stiffness: 180, damping: 18 }}
          style={{ marginBottom: '28px', maxWidth: '340px', position: 'relative', marginLeft: '4px' }}
        >
          <div style={{
            background: '#1e1914',
            borderRadius: '18px',
            padding: '18px 22px',
            boxShadow: '4px 5px 0px rgba(0,0,0,0.4)',
            border: '2px solid #5c554c',
            position: 'relative',
          }}>
            {/* Bubble tail → points left toward Flake */}
            <div style={{
              position: 'absolute', left: '-15px', bottom: '32px',
              width: 0, height: 0,
              borderTop: '9px solid transparent',
              borderBottom: '9px solid transparent',
              borderRight: '15px solid #5c554c',
            }} />
            <div style={{
              position: 'absolute', left: '-11px', bottom: '33px',
              width: 0, height: 0,
              borderTop: '8px solid transparent',
              borderBottom: '8px solid transparent',
              borderRight: '13px solid #1e1914',
            }} />

            <p style={{
              fontFamily: "'Architects Daughter', cursive",
              fontSize: '13px', color: '#ede6db',
              margin: '0 0 12px', lineHeight: 1.6,
            }}>
              {messages[msgIdx](timeDisplay)}
            </p>

            {/* Timer pill */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: '#1a1510', borderRadius: '8px', padding: '6px 14px',
            }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#e75d0b', animation: 'pulseDot 1.2s ease-in-out infinite', flexShrink: 0 }} />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '20px', fontWeight: 700, color: '#e75d0b', letterSpacing: '0.05em' }}>
                {timeDisplay}
              </span>
              <span style={{ fontFamily: "'Architects Daughter', cursive", fontSize: '11px', color: '#a39d94' }}>
                on page
              </span>
            </div>

            <p style={{
              fontFamily: "'Architects Daughter', cursive",
              fontSize: '12px', color: '#8f887e',
              margin: '10px 0 0', textAlign: 'right',
            }}>
              Still here? I'm flattered. ⬡
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  )
}
