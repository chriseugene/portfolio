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

/* Every section fades and rises into place the first time it scrolls
   into view, so moving between pages of the site feels continuous.
   Opacity + translate only (no filter), so fixed-position children
   such as the Skills mascot keep working once the animation ends. */
function PageTransition({ children }) {
  const ref = useRef(null)
  // Once the entrance finishes, drop the leftover transform. A transform on
  // this wrapper (even translateY(0)) would turn it into the containing block
  // for position: fixed children like the Skills mascot.
  const clearTransform = () => {
    const el = ref.current
    if (!el) return
    el.getAnimations?.().forEach(a => a.cancel())
    el.style.transform = 'none'
  }
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={clearTransform}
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
        <main>
          <Hero />
          <PageTransition><About /></PageTransition>
          <PageTransition><WorkSection /></PageTransition>
          <PageTransition><Education /></PageTransition>
          <PageTransition><Experience /></PageTransition>
          <PageTransition><Skills /></PageTransition>
          <PageTransition><RamanLab /></PageTransition>
          <PageTransition><ProcessSection /></PageTransition>
          <PageTransition><References /></PageTransition>
          <PageTransition><TimeTracker /></PageTransition>
          <Footer />
        </main>
      </motion.div>
    </MotionConfig>
  )
}
