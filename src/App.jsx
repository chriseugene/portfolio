import { useRef } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import Navbar         from './components/Navbar'
import Hero           from './components/Hero'
import About          from './components/About'
import WorkSection    from './components/WorkSection'
import Education      from './components/Education'
import Experience     from './components/Experience'
import Skills         from './components/Skills'
import RamanLab       from './components/RamanLab'
import ProcessSection from './components/ProcessSection'
import References     from './components/References'
import TimeTracker    from './components/TimeTracker'
import Footer         from './components/Footer'

/* Each section gets its own entrance the first time it scrolls into view,
   so moving from one part of the site to the next feels like turning to
   a new page. Visitors with "reduce motion" on just see the content. */
const EFFECTS = {
  rise:     { hidden: { opacity: 0, y: 60 },                     show: { opacity: 1, y: 0 } },
  fromLeft: { hidden: { opacity: 0, x: -120 },                   show: { opacity: 1, x: 0 } },
  fromRight:{ hidden: { opacity: 0, x: 120 },                    show: { opacity: 1, x: 0 } },
  zoomIn:   { hidden: { opacity: 0, scale: 0.9 },                show: { opacity: 1, scale: 1 } },
  drop:     { hidden: { opacity: 0, y: -70 },                    show: { opacity: 1, y: 0 } },
  lift:     { hidden: { opacity: 0, y: 160, scale: 0.97 },       show: { opacity: 1, y: 0, scale: 1 } },
  tilt:     { hidden: { opacity: 0, y: 50, rotate: -2 },         show: { opacity: 1, y: 0, rotate: 0 } },
  zoomOut:  { hidden: { opacity: 0, scale: 1.08 },               show: { opacity: 1, scale: 1 } },
}

function PageTransition({ effect = 'rise', children }) {
  const ref = useRef(null)
  // When the entrance ends, clear the leftover transform. Even an identity
  // transform on this wrapper would trap position: fixed children (like the
  // Skills mascot) inside the section.
  const clear = () => {
    const el = ref.current
    if (!el) return
    el.getAnimations?.().forEach(a => a.cancel())
    el.style.transform = 'none'
  }
  const v = EFFECTS[effect]
  return (
    <motion.div
      ref={ref}
      initial={v.hidden}
      whileInView={v.show}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={clear}
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={{ background: '#110e0b', color: '#ede6db' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <Navbar />
        <main style={{ overflowX: 'clip' }}>
          <Hero />
          <PageTransition effect="rise"><About /></PageTransition>
          <PageTransition effect="fromLeft"><WorkSection /></PageTransition>
          <PageTransition effect="fromRight"><Education /></PageTransition>
          <PageTransition effect="zoomIn"><Experience /></PageTransition>
          <PageTransition effect="drop"><Skills /></PageTransition>
          <PageTransition effect="lift"><RamanLab /></PageTransition>
          <PageTransition effect="tilt"><ProcessSection /></PageTransition>
          <PageTransition effect="fromLeft"><References /></PageTransition>
          <PageTransition effect="zoomOut"><TimeTracker /></PageTransition>
          <Footer />
        </main>
      </motion.div>
    </MotionConfig>
  )
}
