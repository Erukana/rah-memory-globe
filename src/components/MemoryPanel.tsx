import { AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Memory, StaffMessage } from '../types/memory'
import { assetUrl } from '../utils/globe'
import { ExperienceDialog } from './ExperienceDialog'
import { MemoryMedia } from './MemoryMedia'

interface MemoryPanelProps {
  memory?: Memory
  notes?: StaffMessage[]
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
  tourControls?: ReactNode
}

export function MemoryPanel({ memory, notes, onClose, onPrevious, onNext, tourControls }: MemoryPanelProps) {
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
            {!!notes?.length && (
              <section className="memory-notes" aria-labelledby="memory-notes-title">
                <h3 id="memory-notes-title">Notes from your RAH family</h3>
                {notes.map((note) => (
                  <blockquote className="memory-note" key={note.id}>
                    {note.image && <img src={assetUrl(note.image)} alt={note.imageAlt ?? ''} loading="lazy" />}
                    <p>{note.message}</p>
                    <footer>{note.contributor} · {note.role}</footer>
                    <MemoryMedia {...note} title={note.contributor} />
                  </blockquote>
                ))}
              </section>
            )}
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
