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

export default function App() {
  return (
    <div style={{ background: '#110e0b', color: '#ede6db' }}>
      <Navbar />
      <main>
        <Hero />
        <About />
        <WorkSection />
        <Education />
        <Experience />
        <Skills />
        <RamanLab />
        <ProcessSection />
        <References />
        <TimeTracker />
        <Footer />
      </main>
    </div>
  )
}
