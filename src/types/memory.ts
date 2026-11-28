export type MemoryCategory =
  | 'Where It All Began'
  | 'The RAH Family'
  | 'Behind the Scenes'
  | 'Unforgettable Nights'
  | 'Leadership & Impact'
  | 'Favorite Memories'
  | 'Messages of Gratitude'
  | 'The Next Chapter'

export interface Memory {
  id: string
  title: string
  semester: string
  date: string
  category: MemoryCategory
  description: string
  image: string
  imageAlt: string
  contributor: string
  appreciation: string
  audio?: string
  video?: string
  captions?: string
  transcript?: string
  featured: boolean
  tribute?: boolean
}

export interface StaffMessage {
  id: string
  contributor: string
  role: string
  message: string
  image?: string
  imageAlt?: string
  audio?: string
  video?: string
  captions?: string
  transcript?: string
}

export interface ExperienceConfig {
  title: string
  subtitle: string
  role: string
  dateRange: string
  recipient: string
  introLines: string[]
  semesters: string[]
  categories: MemoryCategory[]
}
