interface PhotoMemory {
  id: string
  title: string
  semester: string
  date?: string
  endDate?: string
  image: string
  localImage?: string
  imageAlt: string
  featured?: boolean
}

export interface TributeMemory extends PhotoMemory {
  tribute: true
  audio?: string
  video?: string
  videoDurationSeconds?: number
  captions?: string
  transcript?: string
}

export type Memory = (PhotoMemory & { tribute?: false }) | TributeMemory

export interface ExperienceConfig {
  title: string
  subtitle: string
  openingMessage: string
  role: string
  dateRange: string
  recipient: string
  semesters: string[]
}
