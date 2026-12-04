import { AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { ExperienceDialog } from './ExperienceDialog'
import { MemoryMedia } from './MemoryMedia'
import type { TributeMemory } from '../types/memory'

export function Tribute({ open, onClose, memory }: { open: boolean; onClose: () => void; memory?: TributeMemory }) {
  return (
    <AnimatePresence>
      {open && (
        <ExperienceDialog className="tribute" label="Final tribute" onClose={onClose}>
          <button className="icon-button tribute-close" type="button" onClick={onClose} aria-label="Close tribute"><X /></button>
          <div className="tribute-glow" aria-hidden="true" />
          <div className="tribute-content">
            <h2>The End of a Chapter, Not the End of Your Impact.</h2>
            <article className="tribute-letter" aria-labelledby="tribute-letter-title">
              <h3 id="tribute-letter-title">You Helped Create a World of Memories.</h3>
              <p>Your impact extends far beyond these events, the late nights, and the walls of the Student Center Pit. It lives on in the friendships formed, the laughter shared, the connections made, and the countless moments that made Rowan feel like home.</p>
              <p>Thank you for being part of so many students' journeys toward finding connection, belonging, and community. Through your dedication, creativity, and commitment, you have created experiences that will be remembered long after the events have ended.</p>
              <p>As you begin your next chapter, may this world of memories serve as a small reminder of the lives you have touched and the legacy you leave behind.</p>
              <p className="tribute-emphasis"><strong>Every event had an ending, but your impact never will.</strong></p>
              <p className="tribute-signature">With heartfelt gratitude,<br /><strong>Erwin Wambi</strong></p>
            </article>
            {memory && <MemoryMedia {...memory} />}
          </div>
        </ExperienceDialog>
      )}
    </AnimatePresence>
  )
}
