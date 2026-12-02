import type { Memory } from '../types/memory'
import { assetUrl } from '../utils/globe'
import { EventDate } from './EventDate'

export function MemoryGallery({ memories, onSelect }: { memories: Memory[]; onSelect: (memory: Memory) => void }) {
  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="section-heading">
        <p className="eyebrow">Accessible alternative</p>
        <h2 id="gallery-title">Memory gallery</h2>
        <p>Every memory from the globe, presented in a keyboard-friendly two-dimensional collection.</p>
      </div>
      {!memories.length && <p role="status">No events are available for this semester.</p>}
      <div className="gallery-grid">
        {memories.map((memory) => (
          <button className={memory.tribute ? 'gallery-card tribute-card' : 'gallery-card'} type="button" key={memory.id} onClick={() => onSelect(memory)}>
            <img src={assetUrl(memory.image)} alt={memory.imageAlt} loading="lazy" />
            <span className="gallery-card-copy">
              <small>{memory.semester}</small>
              <strong>{memory.title}</strong>
              <EventDate date={memory.date} endDate={memory.endDate} />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
