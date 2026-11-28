import type { Memory } from '../types/memory'

export type Point3 = [number, number, number]

export function fibonacciSphere(count: number, radius = 4.4): Point3[] {
  if (count <= 0) return []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  return Array.from({ length: count }, (_, index) => {
    const y = 1 - ((index + 0.5) / count) * 2
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * index
    return [
      Math.cos(theta) * ringRadius * radius,
      y * radius,
      Math.sin(theta) * ringRadius * radius,
    ]
  })
}

export function assetUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, '')
  if (__RAH_SINGLE_FILE__) return window.__RAH_OFFLINE_ASSETS__?.[cleanPath] ?? ''
  return `${import.meta.env.BASE_URL}${cleanPath}`
}

export function filterMemories(
  memories: Memory[],
  category: string,
  semester: string,
): Memory[] {
  return memories.filter(
    (memory) =>
      (category === 'All memories' || memory.category === category) &&
      (semester === 'All semesters' || memory.semester === semester),
  )
}

export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}
