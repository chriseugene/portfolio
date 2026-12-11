import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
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

/* ─────────────────────────────────────────────────────────
   One full-screen page at a time. A swipe, scroll, arrow key
   or nav-bar click brings in the next page with its own
   transition. Pages taller than the screen scroll inside
   first; the next swipe at the bottom moves on.
───────────────────────────────────────────────────────── */

// `ids` are the #anchors (nav links, deep links) that open that page.
const PAGES = [
  { key: 'home',       label: 'Home',       ids: ['home'],       effect: 'fade',      render: () => <Hero /> },
  { key: 'about',      label: 'About',      ids: ['about'],      effect: 'rise',      render: () => <About /> },
  { key: 'work',       label: 'Work',       ids: ['work'],       effect: 'fromRight', render: () => <WorkSection /> },
  { key: 'education',  label: 'Education',  ids: ['education'],  effect: 'fromLeft',  render: () => <Education /> },
  { key: 'experience', label: 'Experience', ids: ['experience'], effect: 'zoomIn',    render: () => <Experience /> },
  { key: 'skills',     label: 'Skills',     ids: ['skills'],     effect: 'drop',      render: () => <Skills /> },
  { key: 'lab',        label: 'Lab',        ids: ['lab'],        effect: 'lift',      render: () => <RamanLab /> },
  { key: 'process',    label: 'Process',    ids: ['process'],    effect: 'tilt',      render: () => <ProcessSection /> },
  { key: 'notes',      label: 'Notes',      ids: ['references'], effect: 'fromRight', render: () => <References /> },
  { key: 'contact',    label: 'Contact',    ids: ['contact'],    effect: 'zoomOut',   render: () => <><TimeTracker /><Footer /></> },
]

// Where each page starts before sliding into place. When going back up,
// vertical/horizontal offsets flip so the page comes from the other side.
const ENTER = {
  fade:      { opacity: 0, scale: 1.03 },
  rise:      { opacity: 0, y: '30%' },
  fromRight: { opacity: 0, x: '35%' },
  fromLeft:  { opacity: 0, x: '-35%' },
  zoomIn:    { opacity: 0, scale: 0.82 },
  drop:      { opacity: 0, y: '-30%' },
  lift:      { opacity: 0, y: '45%', scale: 0.94 },
  tilt:      { opacity: 0, y: '25%', rotate: -4, scale: 0.96 },
  zoomOut:   { opacity: 0, scale: 1.18 },
}
const flip = v => (typeof v === 'string' ? (v.startsWith('-') ? v.slice(1) : '-' + v) : -v)

const variants = {
  enter: ({ dir, effect }) => {
    const s = { ...ENTER[effect] }
    if (dir < 0) {
      if ('y' in s) s.y = flip(s.y)
      if ('x' in s) s.x = flip(s.x)
    }
    return s
  },
  center: {
    opacity: 1, x: 0, y: 0, scale: 1, rotate: 0,
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
  exit: ({ dir }) => ({
    opacity: 0, y: dir > 0 ? '-12%' : '12%', scale: 0.94,
    transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] },
  }),
}

const LOCK_MS = 950        // ignore input while a transition plays
const GESTURE_GAP_MS = 180 // a pause this long starts a new wheel gesture

function pageFromHash() {
  const id = window.location.hash.replace('#', '')
  const i = PAGES.findIndex(p => p.ids.includes(id))
  return i < 0 ? 0 : i
}

export default function App() {
  const [[index, dir, fromBottom], setPage] = useState(() => [pageFromHash(), 1, false])
  const lockedUntil = useRef(0)
  const wheel = useRef({ last: 0, edgeDown: false, edgeUp: false, used: false })
  const touch = useRef(null)

  // fromBottom: when you scroll back up one page, land at its bottom so you
  // keep reading upward. Jumps from the nav bar always land at the top.
  const go = useCallback((target, fromBottom = false) => {
    setPage(prev => {
      const [cur] = prev
      const next = Math.max(0, Math.min(PAGES.length - 1, target))
      if (next === cur || performance.now() < lockedUntil.current) return prev
      lockedUntil.current = performance.now() + LOCK_MS
      return [next, next > cur ? 1 : -1, fromBottom && next < cur]
    })
  }, [])

  // Keep the URL in sync so pages can be linked to directly.
  useEffect(() => {
    history.replaceState(null, '', index === 0 ? window.location.pathname : '#' + PAGES[index].ids[0])
    window.dispatchEvent(new CustomEvent('pager:change', { detail: { index } }))
  }, [index])

  useEffect(() => {
    const scroller = () => document.querySelector(`[data-scroller="${PAGES[index].key}"]`)

    const atEdges = () => {
      const el = scroller()
      if (!el) return { top: true, bottom: true }
      return {
        top: el.scrollTop <= 24,
        bottom: el.scrollTop + el.clientHeight >= el.scrollHeight - 24,
      }
    }

    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const now = performance.now()
      const w = wheel.current
      // While a page is changing (and for the rest of the gesture that
      // changed it), swallow the scroll so it doesn't run down the new page.
      if (now < lockedUntil.current || (w.used && now - w.last <= GESTURE_GAP_MS)) {
        w.last = now
        e.preventDefault()
        return
      }
      // A new gesture only counts if it starts at the page's top/bottom edge,
      // so trackpad momentum from scrolling inside a page can't skip ahead.
      if (now - w.last > GESTURE_GAP_MS) {
        const { top, bottom } = atEdges()
        w.edgeDown = bottom
        w.edgeUp = top
        w.used = false
      }
      w.last = now
      if (w.used || Math.abs(e.deltaY) < 4) return
      if (e.deltaY > 0 && w.edgeDown) { w.used = true; e.preventDefault(); go(index + 1) }
      else if (e.deltaY < 0 && w.edgeUp) { w.used = true; e.preventDefault(); go(index - 1, true) }
    }

    const onTouchStart = (e) => {
      const { top, bottom } = atEdges()
      touch.current = { y: e.touches[0].clientY, x: e.touches[0].clientX, top, bottom }
    }
    const onTouchEnd = (e) => {
      const t = touch.current
      touch.current = null
      if (!t) return
      const dy = t.y - e.changedTouches[0].clientY
      const dx = t.x - e.changedTouches[0].clientX
      if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx)) return
      const { top, bottom } = atEdges()
      if (dy > 0 && t.bottom && bottom) go(index + 1)
      else if (dy < 0 && t.top && top) go(index - 1, true)
    }

    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return
      const { top, bottom } = atEdges()
      const down = ['ArrowDown', 'PageDown', ' '].includes(e.key)
      const up = ['ArrowUp', 'PageUp'].includes(e.key)
      if (down || up) {
        e.preventDefault()
        const el = scroller()
        // Read the rest of a long page first, then move to the next one.
        if (down && !bottom) el?.scrollBy({ top: el.clientHeight * 0.8, behavior: 'smooth' })
        else if (up && !top) el?.scrollBy({ top: -el.clientHeight * 0.8, behavior: 'smooth' })
        else go(index + (down ? 1 : -1), up)
      }
      else if (e.key === 'Home') { e.preventDefault(); go(0) }
      else if (e.key === 'End') { e.preventDefault(); go(PAGES.length - 1) }
    }

    // Any link to #section on the site (nav bar, logo, buttons) opens that page.
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href').slice(1)
      const i = PAGES.findIndex(p => p.ids.includes(id))
      if (i < 0) return
      e.preventDefault()
      lockedUntil.current = 0
      go(i)
    }

    const onHash = () => { lockedUntil.current = 0; go(pageFromHash()) }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('hashchange', onHash)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [index, go])

  // The whole site lives in fixed pages, so the window itself never scrolls.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const page = PAGES[index]

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ position: 'fixed', inset: 0, background: '#110e0b', color: '#ede6db', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 60 }}>
          <Navbar />
        </div>

        <AnimatePresence initial={false} custom={{ dir, effect: page.effect }}>
          <motion.div
            key={page.key}
            custom={{ dir, effect: page.effect }}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ position: 'absolute', inset: 0, zIndex: 1, willChange: 'transform, opacity' }}
          >
            <div
              data-scroller={page.key}
              onScroll={e => window.dispatchEvent(new CustomEvent('pager:scroll', { detail: { top: e.currentTarget.scrollTop } }))}
              style={{
                height: '100%',
                overflowY: 'auto',
                overflowX: 'hidden',
                overscrollBehavior: 'contain',
                paddingTop: index === 0 ? 0 : '72px',
                background: '#110e0b',
              }}
            >
              <PageStart fromBottom={fromBottom} />
              {/* Short pages sit in the middle of the screen; long ones scroll. */}
              <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                {page.render()}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <PageDots index={index} onPick={i => { lockedUntil.current = 0; go(i) }} />
      </div>
    </MotionConfig>
  )
}

/* Going back up lands at the bottom of the previous page, so continuing to
   scroll up reads it in reverse, like turning back through a book. */
function PageStart({ fromBottom }) {
  const ref = useRef(null)
  useEffect(() => {
    const scroller = ref.current?.parentElement
    if (scroller && fromBottom) scroller.scrollTop = scroller.scrollHeight
  }, [fromBottom])
  return <div ref={ref} />
}

/* Side dots (hidden on phones, where they'd cover text): where you are, and a quick way to jump to any page. */
function PageDots({ index, onPick }) {
  return (
    <nav
      aria-label="Pages"
      className="hidden sm:flex"
      style={{ position: 'absolute', right: 'clamp(8px, 1.6vw, 22px)', top: '50%', transform: 'translateY(-50%)', zIndex: 70, flexDirection: 'column', gap: '10px' }}
    >
      {PAGES.map((p, i) => (
        <button
          key={p.key}
          onClick={() => onPick(i)}
          aria-label={`Go to ${p.label}`}
          aria-current={i === index ? 'page' : undefined}
          title={p.label}
          style={{
            width: '10px',
            height: i === index ? '26px' : '10px',
            borderRadius: '10px',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            background: i === index ? '#e75d0b' : 'rgba(237,230,219,0.28)',
            boxShadow: i === index ? '0 0 10px rgba(231,93,11,0.55)' : 'none',
            transition: 'height 0.35s ease, background 0.35s ease',
          }}
        />
      ))}
    </nav>
  )
}
