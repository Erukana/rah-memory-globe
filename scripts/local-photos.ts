import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export function availableLocalPhoto(publicDir: string, path?: string): string | undefined {
  if (!path || !/^usb-only\/photos\/[\w-]+(?:\/[\w-]+)*\.(avif|jpe?g|png|webp)$/i.test(path)) return
  if (existsSync(resolve(publicDir, path))) return path
}
