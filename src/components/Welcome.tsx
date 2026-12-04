import type { ExperienceConfig } from '../types/memory'
import { ExperienceDialog } from './ExperienceDialog'

export function Welcome({ config, onExplore }: { config: ExperienceConfig; onExplore: () => void }) {
  return (
    <ExperienceDialog className="intro" label="Welcome" onClose={onExplore}>
      <div className="intro-title">
        <p className="eyebrow">{config.subtitle}</p>
        <h1>{config.title}</h1>
        <p className="intro-subtitle">{config.openingMessage}</p>
        <p>{config.role}</p>
        <p className="intro-dates">{config.dateRange}</p>
        <button className="gold-button" type="button" onClick={onExplore}>Explore Your World</button>
      </div>
    </ExperienceDialog>
  )
}
