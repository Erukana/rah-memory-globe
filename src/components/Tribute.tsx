import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ExperienceDialog } from './ExperienceDialog'
import { MemoryMedia } from './MemoryMedia'
import type { Memory } from '../types/memory'

const tributeLines = [
  'You helped create a world of memories.',
  'Your impact extends beyond the events, the late nights, and the walls of the Student Center.',
  'Thank you for being part of our journey.',
  'Once RAH, Always RAH.',
]

export function Tribute({ open, reducedMotion, onClose, memory }: { open: boolean; reducedMotion: boolean; onClose: () => void; memory?: Memory }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open) {
      setIndex(0)
      return
    }
    if (reducedMotion) setIndex(tributeLines.length)
  }, [open, reducedMotion])

  useEffect(() => {
    if (!open || reducedMotion || index >= tributeLines.length) return
    const timer = window.setTimeout(() => setIndex((value) => value + 1), 2200)
    return () => window.clearTimeout(timer)
  }, [index, open, reducedMotion])

  return (
    <AnimatePresence>
      {open && (
        <ExperienceDialog className="tribute" label="Final tribute" onClose={onClose}>
          <button className="icon-button tribute-close" type="button" onClick={onClose} aria-label="Close tribute"><X /></button>
          <div className="tribute-glow" aria-hidden="true" />
          <div className="tribute-content">
            <p className="eyebrow">One last memory</p>
            {tributeLines.map((line, lineIndex) => (
              <motion.p
                key={line}
                className={lineIndex === tributeLines.length - 1 ? 'tribute-signature-line' : ''}
                initial={{ opacity: 0, y: 18 }}
                aria-hidden={lineIndex > index && !reducedMotion}
                animate={lineIndex <= index || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.8 }}
              >{line}</motion.p>
            ))}
            {(index >= tributeLines.length || reducedMotion) && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="final-signoff">
                {memory?.video
                  ? <MemoryMedia {...memory} />
                  : <div className="video-placeholder"><span>Final appreciation video</span><small>Space for a message from the RAH team</small></div>}
                <h2>With Gratitude,<br />Your RAH Family</h2>
              </motion.div>
            )}
          </div>
        </ExperienceDialog>
      )}
    </AnimatePresence>
  )
}
