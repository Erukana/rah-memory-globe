import { AnimatePresence, motion } from 'framer-motion'
import { SkipForward } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ExperienceConfig } from '../types/memory'
import { ExperienceDialog } from './ExperienceDialog'

interface IntroductionProps {
  config: ExperienceConfig
  reducedMotion: boolean
  onComplete: () => void
  onReveal: () => void
}

export function Introduction({ config, reducedMotion, onComplete, onReveal }: IntroductionProps) {
  const [index, setIndex] = useState(reducedMotion ? config.introLines.length : 0)
  const ready = index >= config.introLines.length

  useEffect(() => {
    if (ready) onReveal()
  }, [onReveal, ready])

  useEffect(() => {
    if (index >= config.introLines.length) return
    const timer = window.setTimeout(() => setIndex((value) => value + 1), 1450)
    return () => window.clearTimeout(timer)
  }, [config.introLines.length, index])

  return (
    <ExperienceDialog
      className={ready ? 'intro intro-reveal' : 'intro'}
      label="Cinematic introduction"
      onClose={ready ? onComplete : () => setIndex(config.introLines.length)}
    >
      <button className="intro-skip" type="button" onClick={() => setIndex(config.introLines.length)}>
        <SkipForward size={17} /> Skip introduction
      </button>
      <div className="intro-orbit" aria-hidden="true"><span /><span /><span /></div>
      <AnimatePresence mode="wait">
        {!ready ? (
          <motion.p
            key={index}
            className="intro-line"
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(5px)' }}
            transition={{ duration: 0.7 }}
          >
            {config.introLines[index]}
          </motion.p>
        ) : (
          <motion.div
            key="title"
            className="intro-title"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1 }}
          >
            <p className="eyebrow">A farewell keepsake</p>
            <h1>{config.title}</h1>
            <p className="intro-subtitle">{config.subtitle}</p>
            <p>{config.role}</p>
            <p className="intro-dates">{config.dateRange}</p>
            <button className="gold-button" type="button" onClick={onComplete}>Explore Your World</button>
          </motion.div>
        )}
      </AnimatePresence>
    </ExperienceDialog>
  )
}
