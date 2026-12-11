import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.12 } },
}

const highlights = [
  { icon: '🎓', label: 'GPA 3.90',     sub: 'M.S. ECE · SLU'              },
  { icon: '⚛️', label: 'Faculty Assistant', sub: 'Physics · WashU'           },
  { icon: '🔬', label: 'CVD · Raman · SEM', sub: '2D materials & nanowires' },
  { icon: '📍', label: 'St. Louis, MO', sub: 'Open to relocation'           },
]


export default function About() {
  return (
    <section id="about" style={{ background: '#110e0b', padding: '100px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(40px, 6vw, 80px)',
            flexWrap: 'wrap',
          }}
        >
          {/* ── Photo column ── */}
          <motion.div variants={fadeUp} style={{ flex: '0 0 auto', alignSelf: 'flex-start' }}>
            <div style={{ position: 'relative', width: 'clamp(240px, 28vw, 340px)' }}>
              {/* Orange offset shadow */}
              <div style={{
                position: 'absolute', inset: 0,
                transform: 'translate(12px, 12px)',
                borderRadius: '20px',
                background: '#e75d0b',
                opacity: 0.20,
              }} />
              {/* Dark border accent */}
              <div style={{
                position: 'absolute', inset: 0,
                transform: 'translate(6px, 6px)',
                borderRadius: '20px',
                border: '2px solid #5c554c',
                opacity: 0.10,
              }} />
              {/* Photo card */}
              <div style={{
                position: 'relative',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(26,21,16,0.22)',
                border: '1.5px solid rgba(255,255,255,0.085)',
                aspectRatio: '3 / 4',
              }}>
                <img
                  src="/about-photo.jpg"
                  alt="Chris Eugene"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
                />
                {/* Gradient at bottom */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0, height: '110px',
                  background: 'linear-gradient(to top, rgba(26,21,16,0.60), transparent)',
                }} />
                {/* Available badge */}
                <div style={{
                  position: 'absolute', bottom: '16px', left: '16px',
                  display: 'flex', alignItems: 'center', gap: '7px',
                }}>
                  <span style={{
                    width: '7px', height: '7px', borderRadius: '50%',
                    background: '#28c840', boxShadow: '0 0 6px #28c840',
                    display: 'inline-block', flexShrink: 0,
                  }} />
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '10px', fontWeight: 600,
                    color: 'rgba(245,239,231,0.90)',
                    letterSpacing: '0.04em',
                  }}>
                    faculty assistant · washu physics
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Text column ── */}
          <motion.div variants={stagger} style={{ flex: '1 1 300px', minWidth: '260px' }}>

            {/* Handwritten label */}
            <motion.p variants={fadeUp} style={{
              fontFamily: "'Architects Daughter', cursive",
              fontSize: '16px', color: '#e75d0b',
              marginBottom: '10px',
              transform: 'rotate(-1deg)',
              display: 'inline-block',
            }}>
              about me ✦
            </motion.p>

            {/* Headline */}
            <motion.h2 variants={fadeUp} style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(26px, 4vw, 44px)',
              color: '#f5efe7',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              marginBottom: '22px',
            }}>
              Teaching physics,<br />
              <span style={{ color: '#e75d0b', fontStyle: 'italic' }}>growing materials</span> one layer at a time.
            </motion.h2>

            {/* Bio paragraphs */}
            <motion.p variants={fadeUp} style={{
              fontSize: '15.5px', lineHeight: 1.78,
              color: '#ede6db', marginBottom: '14px',
            }}>
              I'm Chris Eugene, a Faculty Assistant in the Physics Department at
              Washington University in St. Louis. I lead weekly recitation sections and
              support the undergraduate physics labs, helping students connect the math
              on the page to what actually happens on the bench. I hold an M.S. in
              Electrical &amp; Computer Engineering from Saint Louis University (GPA 3.90, May 2026).
            </motion.p>

            <motion.p variants={fadeUp} style={{
              fontSize: '15.5px', lineHeight: 1.78,
              color: '#ede6db', marginBottom: '30px',
            }}>
              My research interest is nanomaterials fabrication: growing thin films by CVD,
              building 2D materials and van der Waals heterostructures, characterizing them
              with Raman and SEM, and turning them into optoelectronic devices. In
              Dr. Kuljanishvili's nanofabrication lab at SLU, I grew ZnO nanowires and
              worked on MoS₂/graphene heterostructures, and I want to take that work much further.
            </motion.p>

            {/* Highlight chips */}
            <motion.div variants={fadeUp} style={{
              display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '28px',
            }}>
              {highlights.map(({ icon, label, sub }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  background: '#1e1914',
                  border: '1.5px solid rgba(255,255,255,0.085)',
                  borderRadius: '14px',
                  padding: '9px 14px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.156)',
                }}>
                  <span style={{ fontSize: '16px' }}>{icon}</span>
                  <div>
                    <p style={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 700, fontSize: '12px',
                      color: '#f5efe7', margin: 0, lineHeight: 1.2,
                    }}>{label}</p>
                    <p style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '9.5px', color: '#8f887e',
                      margin: 0, marginTop: '2px', letterSpacing: '0.03em',
                    }}>{sub}</p>
                  </div>
                </div>
              ))}
            </motion.div>


          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
