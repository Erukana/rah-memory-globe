import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  CirclePause,
  CirclePlay,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import rahLogo from './assets/rah-logo.png?inline'
import { GlobeBoundary } from './components/GlobeBoundary'
import { MemoryGallery } from './components/MemoryGallery'
import { MemoryPanel } from './components/MemoryPanel'
import { Tribute } from './components/Tribute'
import { Welcome } from './components/Welcome'
import configData from './data/config.json'
import { memories } from 'virtual:rah-content'
import type { ExperienceConfig, Memory } from './types/memory'
import { filterMemories, supportsWebGL } from './utils/globe'

const config = configData as ExperienceConfig
const tributeMemory = memories.find((memory) => memory.tribute === true)
const defaultSemester = config.semesters.find((term) => filterMemories(memories, term).length > 0) ?? config.semesters[0]
const MemoryGlobe = lazy(() => import('./components/MemoryGlobe').then(({ MemoryGlobe }) => ({ default: MemoryGlobe })))

function App() {
  const systemReducedMotion = useReducedMotion()
  const [welcomeOpen, setWelcomeOpen] = useState(true)
  const [selectedId, setSelectedId] = useState<string>()
  const [semester, setSemester] = useState(defaultSemester)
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
  const semesterEvents = useMemo(
    () => filterMemories(memories, semester),
    [semester],
  )
  const visibleMemories = useMemo(
    () => semesterEvents.length && tributeMemory ? [...semesterEvents, tributeMemory] : semesterEvents,
    [semesterEvents],
  )
  const eventCount = semesterEvents.length
  const tourMemories = useMemo(() => {
    const featured = semesterEvents.filter((event) => event.featured)
    return featured.length ? featured : semesterEvents
  }, [semesterEvents])
  const selectedMemory = tourActive ? tourMemories[tourIndex] : visibleMemories.find((memory) => memory.id === selectedId)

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
    if (!visibleMemories.length) return
    const currentIndex = visibleMemories.findIndex((memory) => memory.id === selectedId)
    const nextIndex = (currentIndex + direction + visibleMemories.length) % visibleMemories.length
    selectMemory(visibleMemories[nextIndex])
  }, [visibleMemories, selectMemory, selectedId])

  useEffect(() => {
    if (!tourActive || tourPaused || !tourMemories.length) return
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
    setTourIndex(0)
    setTourPaused(false)
    setTourActive(true)
  }

  function changeSemester(term: string) {
    exitTour()
    setInteracting(false)
    setSemester(term)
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
          <img className="brand-mark" src={rahLogo} alt="" width={187} height={124} />
          <span><strong>A World of Memories</strong><small>{config.dateRange}</small></span>
        </button>
        <nav aria-label="Experience controls">
          <button type="button" className="header-button" onClick={() => setMotionPaused((value) => !value)}>
            {motionPaused ? <CirclePlay size={17} /> : <CirclePause size={17} />}
            {motionPaused ? 'Resume motion' : 'Pause motion'}
          </button>
        </nav>
      </header>

      <main id="main-content">
        <section className={webglAvailable ? 'experience' : 'experience is-gallery'} aria-label="Memory globe experience">
          <div className="experience-title">
            <p className="eyebrow">Celebrating {config.recipient}</p>
            <h1>{config.title}</h1>
            <p className="experience-prompt">Explore the world of memories you helped create.</p>
          </div>

          <div className="filter-panel">
            <label>
              <span>Semester</span>
              <select value={semester} onChange={(event) => changeSemester(event.target.value)}>
                {config.semesters.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <p role="status">{eventCount} {eventCount === 1 ? 'event' : 'events'}</p>
          </div>

          {!eventCount ? (
            <div className="term-empty">
              <h2>{semester}</h2>
              <p>Events for this semester will appear here.</p>
            </div>
          ) : webglAvailable ? (
            <>
              <GlobeBoundary onUnavailable={() => setWebglAvailable(false)}>
                <Suspense fallback={<p className="globe-loading" role="status">Gathering the memories…</p>}>
                  <MemoryGlobe
                    memories={visibleMemories}
                    selectedId={selectedMemory?.id}
                    paused={motionPaused || interacting || tourPaused || tributeOpen}
                    reducedMotion={reducedMotion}
                    assembled={!welcomeOpen || reducedMotion}
                    onSelect={selectMemory}
                    onInteractionChange={setInteracting}
                  />
                </Suspense>
              </GlobeBoundary>
              <button className="keyboard-memories" type="button" onClick={() => selectMemory(visibleMemories[0])}>
                Open first memory
              </button>
            </>
          ) : (
            <div className="gallery-view-wrap">
              <p className="webgl-note">The 3D globe is unavailable in this browser, so the accessible gallery is shown instead.</p>
              <MemoryGallery memories={visibleMemories} onSelect={selectMemory} />
            </div>
          )}

          {!!tourMemories.length && <button className="journey-button" type="button" onClick={startTour}>
            <Sparkles size={18} /> Take a Journey
          </button>}
        </section>

        <section className="timeline" aria-labelledby="timeline-title">
          <h2 id="timeline-title">A Journey Worth Remembering.</h2>
          <div role="group" aria-label="Semester timeline">
            {config.semesters.map((term) => (
              <button type="button" key={term} aria-pressed={semester === term} onClick={() => {
                changeSemester(term)
                document.querySelector('.experience')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
              }}>{term}</button>
            ))}
          </div>
        </section>

        <section className="farewell-section" aria-labelledby="farewell-title">
          <h2 id="farewell-title">Beyond the Last Event.</h2>
          <button className="gold-button" type="button" onClick={() => setTributeOpen(true)}>
            Read the Farewell
          </button>
        </section>
      </main>
      <footer className="site-footer">
        <p>Created with gratitude, in celebration of your RAH legacy.</p>
      </footer>

      <MemoryPanel
        memory={selectedMemory}
        onClose={tourActive ? exitTour : () => setSelectedId(undefined)}
        onPrevious={() => navigateMemory(-1)}
        onNext={() => navigateMemory(1)}
        tourControls={tourActive ? (
          <div className="tour-controls" aria-label="Guided journey controls">
            <div><span>Guided journey</span><strong>{tourIndex + 1} of {tourMemories.length}</strong></div>
            <button type="button" onClick={() => setTourPaused((value) => !value)} aria-label={tourPaused ? 'Resume tour' : 'Pause tour'}>
              {tourPaused ? <Play /> : <Pause />}
            </button>
            <button type="button" onClick={advanceTour} aria-label={tourIndex === tourMemories.length - 1 ? 'Open final tribute' : 'Skip to next memory'}><SkipForward /></button>
            <button type="button" onClick={exitTour} aria-label="Exit tour"><X /></button>
          </div>
        ) : undefined}
      />

      <AnimatePresence>
        {surprise && (
          <motion.div className="surprise-toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Sparkles size={18} /><span>{surprise}</span><button type="button" onClick={() => setSurprise(undefined)} aria-label="Dismiss message"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <Tribute open={tributeOpen} onClose={() => setTributeOpen(false)} memory={tributeMemory} />

      <AnimatePresence>
        {welcomeOpen && <Welcome config={config} onExplore={() => setWelcomeOpen(false)} />}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}

export default App
