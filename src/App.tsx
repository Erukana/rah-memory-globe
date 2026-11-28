import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  CirclePause,
  CirclePlay,
  GalleryHorizontalEnd,
  Globe2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { GlobeBoundary } from './components/GlobeBoundary'
import { Introduction } from './components/Introduction'
import { MemoryGallery } from './components/MemoryGallery'
import { MemoryPanel } from './components/MemoryPanel'
import { StaffMessages } from './components/StaffMessages'
import { Tribute } from './components/Tribute'
import configData from './data/config.json'
import memoriesData from './data/memories.json'
import messagesData from './data/messages.json'
import type { ExperienceConfig, Memory, StaffMessage } from './types/memory'
import { filterMemories, supportsWebGL } from './utils/globe'

const config = configData as ExperienceConfig
const memories = memoriesData as Memory[]
const messages = messagesData as StaffMessage[]
const tributeMemory = memories.find((memory) => memory.tribute)
const MemoryGlobe = lazy(() => import('./components/MemoryGlobe').then(({ MemoryGlobe }) => ({ default: MemoryGlobe })))

function App() {
  const systemReducedMotion = useReducedMotion()
  const [introOpen, setIntroOpen] = useState(true)
  const [assembled, setAssembled] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [category, setCategory] = useState('All memories')
  const [semester, setSemester] = useState('All semesters')
  const [view, setView] = useState<'globe' | 'gallery'>('globe')
  const [motionPaused, setMotionPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [tributeOpen, setTributeOpen] = useState(false)
  const [tourActive, setTourActive] = useState(false)
  const [tourPaused, setTourPaused] = useState(false)
  const [tourIndex, setTourIndex] = useState(0)
  const [exploredIds, setExploredIds] = useState<Set<string>>(new Set())
  const [surprise, setSurprise] = useState<string>()
  const [webglAvailable, setWebglAvailable] = useState(supportsWebGL)

  const reducedMotion = Boolean(systemReducedMotion || motionPaused)
  const activeMemories = useMemo(
    () => filterMemories(memories, category, semester),
    [category, semester],
  )
  const activeIds = useMemo(() => new Set(activeMemories.map((memory) => memory.id)), [activeMemories])
  const tourMemories = useMemo(() => memories.filter((memory) => memory.featured && !memory.tribute), [])
  const selectedMemory = tourActive ? tourMemories[tourIndex] : memories.find((memory) => memory.id === selectedId)
  const revealGlobe = useCallback(() => setAssembled(true), [])

  useEffect(() => {
    if (!webglAvailable) setView('gallery')
  }, [webglAvailable])

  const selectMemory = useCallback((memory: Memory) => {
    setExploredIds((current) => current.has(memory.id) ? current : new Set(current).add(memory.id))
    if (memory.tribute) {
      setSelectedId(undefined)
      setTributeOpen(true)
      return
    }
    setSelectedId(memory.id)
  }, [])

  useEffect(() => {
    if (exploredIds.size === 6) setSurprise('The world glows a little brighter because you were part of it.')
  }, [exploredIds.size])

  const navigateMemory = useCallback((direction: 1 | -1) => {
    const collection = activeMemories.length ? activeMemories : memories
    const currentIndex = collection.findIndex((memory) => memory.id === selectedId)
    const nextIndex = (currentIndex + direction + collection.length) % collection.length
    selectMemory(collection[nextIndex])
  }, [activeMemories, selectMemory, selectedId])

  useEffect(() => {
    if (!tourActive || tourPaused) return
    const timer = window.setTimeout(() => {
      if (tourIndex >= tourMemories.length - 1) {
        setTourActive(false)
        setSelectedId(undefined)
        setTributeOpen(true)
      } else {
        setTourIndex((value) => value + 1)
      }
    }, reducedMotion ? 6500 : 4800)
    return () => window.clearTimeout(timer)
  }, [reducedMotion, tourActive, tourIndex, tourMemories.length, tourPaused])

  function startTour() {
    setView(webglAvailable ? 'globe' : 'gallery')
    setCategory('All memories')
    setSemester('All semesters')
    setTourIndex(0)
    setTourPaused(false)
    setTourActive(true)
  }

  function advanceTour() {
    if (tourIndex < tourMemories.length - 1) {
      setTourIndex(tourIndex + 1)
    } else {
      exitTour()
      setTributeOpen(true)
    }
  }

  function exitTour() {
    setTourActive(false)
    setTourPaused(false)
    setSelectedId(undefined)
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div className="app-shell" data-motion={motionPaused ? 'paused' : 'running'}>
      <a className="skip-link" href="#main-content">Skip to memories</a>
      <header className="site-header">
        <button
          className="brand"
          type="button"
          aria-label="Reveal a hidden RAH message"
          onClick={() => setSurprise('Once RAH, Always RAH. Some families are built one late night at a time.')}
        >
          <span className="brand-mark">RAH</span>
          <span><strong>A World of Memories</strong><small>{config.dateRange}</small></span>
        </button>
        <nav aria-label="Experience controls">
          <button type="button" className="header-button" onClick={() => { setAssembled(false); setIntroOpen(true) }}><RotateCcw size={16} /> Replay intro</button>
          <button type="button" className="header-button" onClick={() => setMotionPaused((value) => !value)}>
            {motionPaused ? <CirclePlay size={17} /> : <CirclePause size={17} />}
            {motionPaused ? 'Resume motion' : 'Pause motion'}
          </button>
        </nav>
      </header>

      <main id="main-content">
        <section className={view === 'gallery' ? 'experience is-gallery' : 'experience'} aria-label="Memory globe experience">
          <div className="experience-title">
            <p className="eyebrow">Celebrating {config.recipient}</p>
            <h1>{config.title}</h1>
          </div>

          <div className="filter-panel" aria-label="Filter memories">
            <label>
              <span>Chapter</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option>All memories</option>
                {config.categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>Semester</span>
              <select value={semester} onChange={(event) => setSemester(event.target.value)}>
                <option>All semesters</option>
                {config.semesters.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <p role="status">{activeMemories.length} {activeMemories.length === 1 ? 'memory' : 'memories'}</p>
          </div>

          <div className="view-switcher" role="group" aria-label="Choose memory view">
            <button type="button" aria-pressed={view === 'globe'} className={view === 'globe' ? 'active' : ''} onClick={() => setView('globe')} disabled={!webglAvailable}>
              <Globe2 size={17} /> 3D globe
            </button>
            <button type="button" aria-pressed={view === 'gallery'} className={view === 'gallery' ? 'active' : ''} onClick={() => setView('gallery')}>
              <GalleryHorizontalEnd size={17} /> Gallery
            </button>
          </div>

          {view === 'globe' && webglAvailable ? (
            <GlobeBoundary onUnavailable={() => setWebglAvailable(false)}>
              <Suspense fallback={<p className="globe-loading" role="status">Gathering the memories…</p>}>
                <MemoryGlobe
                  memories={memories}
                  activeIds={activeIds}
                  selectedId={selectedMemory?.id}
                  paused={motionPaused || interacting || tourPaused || tributeOpen}
                  reducedMotion={reducedMotion}
                  assembled={assembled}
                  onSelect={selectMemory}
                  onInteractionChange={setInteracting}
                />
              </Suspense>
            </GlobeBoundary>
          ) : (
            <div className="gallery-view-wrap">
              {!webglAvailable && <p className="webgl-note">The 3D globe is unavailable in this browser, so the accessible gallery is shown instead.</p>}
              <MemoryGallery memories={activeMemories} onSelect={selectMemory} />
            </div>
          )}

          {!!tourMemories.length && <button className="journey-button" type="button" onClick={startTour}>
            <Sparkles size={18} /> Take a Journey
          </button>}
        </section>

        <section className="timeline" aria-labelledby="timeline-title">
          <h2 id="timeline-title">Explore by semester</h2>
          <div role="group" aria-label="Semester timeline">
            {['All semesters', ...config.semesters].map((term) => (
              <button type="button" key={term} aria-pressed={semester === term} onClick={() => {
                setSemester(term)
                document.querySelector('.experience')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
              }}>{term}</button>
            ))}
          </div>
        </section>

        <StaffMessages messages={messages} />

        {view === 'globe' && (
          <MemoryGallery memories={activeMemories} onSelect={selectMemory} />
        )}

        <footer className="site-footer">
          <span className="footer-star" aria-hidden="true">✦</span>
          <h2>You helped create this world.<br />Now it’s yours to explore.</h2>
          <p>With gratitude, your RAH family.</p>
        </footer>
      </main>

      <MemoryPanel
        memory={selectedMemory}
        onClose={tourActive ? exitTour : () => setSelectedId(undefined)}
        onPrevious={() => navigateMemory(-1)}
        onNext={() => navigateMemory(1)}
        tourControls={tourActive && (
          <div className="tour-controls" aria-label="Guided journey controls">
            <div><span>Guided journey</span><strong>{tourIndex + 1} of {tourMemories.length}</strong></div>
            <button type="button" onClick={() => setTourPaused((value) => !value)} aria-label={tourPaused ? 'Resume tour' : 'Pause tour'}>
              {tourPaused ? <Play /> : <Pause />}
            </button>
            <button type="button" onClick={advanceTour} aria-label={tourIndex === tourMemories.length - 1 ? 'Open final tribute' : 'Skip to next memory'}><SkipForward /></button>
            <button type="button" onClick={exitTour} aria-label="Exit tour"><X /></button>
          </div>
        )}
      />

      <AnimatePresence>
        {surprise && (
          <motion.div className="surprise-toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Sparkles size={18} /><span>{surprise}</span><button type="button" onClick={() => setSurprise(undefined)} aria-label="Dismiss message"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <Tribute open={tributeOpen} reducedMotion={reducedMotion} onClose={() => setTributeOpen(false)} memory={tributeMemory} />

      <AnimatePresence>
        {introOpen && <Introduction config={config} reducedMotion={reducedMotion} onReveal={revealGlobe} onComplete={() => setIntroOpen(false)} />}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}

export default App
