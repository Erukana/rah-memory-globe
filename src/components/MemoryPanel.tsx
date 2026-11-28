import { AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Memory } from '../types/memory'
import { assetUrl } from '../utils/globe'
import { ExperienceDialog } from './ExperienceDialog'
import { MemoryMedia } from './MemoryMedia'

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
          <div className="memory-image-wrap">
            <img src={assetUrl(memory.image)} alt={memory.imageAlt} />
            <span>{memory.category}</span>
          </div>
          <div className="memory-copy">
            <p className="eyebrow">{memory.date === memory.semester ? memory.semester : `${memory.semester} · ${memory.date}`}</p>
            <h2 id="memory-title">{memory.title}</h2>
            <p className="memory-description">{memory.description}</p>
            <blockquote>{memory.appreciation}</blockquote>
            <p className="contributor">— {memory.contributor}</p>
            <MemoryMedia key={memory.id} {...memory} />
          </div>
          {tourControls ?? <div className="panel-nav">
            <button type="button" onClick={onPrevious}><ChevronLeft size={18} /> Previous</button>
            <button type="button" onClick={onNext}>Next <ChevronRight size={18} /></button>
          </div>}
        </ExperienceDialog>
      )}
    </AnimatePresence>
  )
}
