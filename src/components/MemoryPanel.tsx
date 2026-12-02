import { AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Memory } from '../types/memory'
import { assetUrl } from '../utils/globe'
import { EventDate } from './EventDate'
import { ExperienceDialog } from './ExperienceDialog'

interface MemoryPanelProps {
  memory?: Memory
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
  tourControls?: ReactNode
}

export function MemoryPanel({ memory, onClose, onPrevious, onNext, tourControls }: MemoryPanelProps) {
  return (
    <AnimatePresence>
      {memory && !memory.tribute && (
        <ExperienceDialog className="memory-panel" label={memory.title} onClose={onClose}>
          <button className="icon-button panel-close" type="button" onClick={onClose} aria-label="Close memory">
            <X />
          </button>
          <img className="memory-photo" src={assetUrl(memory.image)} alt={memory.imageAlt} />
          <div className="memory-copy">
            <h2>{memory.title}</h2>
            <p className="eyebrow">{memory.semester}</p>
            <EventDate date={memory.date} endDate={memory.endDate} />
          </div>
          {tourControls ?? <div className="panel-nav">
            <button type="button" onClick={onPrevious}>Previous</button>
            <button type="button" onClick={onNext}>Next</button>
          </div>}
        </ExperienceDialog>
      )}
    </AnimatePresence>
  )
}
