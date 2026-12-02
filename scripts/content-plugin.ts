import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import sharp from 'sharp'
import type { Plugin } from 'vite'
import type { Memory } from '../src/types/memory'
import { availableLocalPhoto } from './local-photos'
import { forWeb, usbOnly } from './web-media'

const contentModule = 'virtual:rah-content'
const resolvedModule = '\0' + contentModule
const memoriesFile = 'src/data/memories.json'
const rasterPhoto = /\.(avif|jpe?g|png|webp)$/i
const maximumWebPhotoEdge = 1200

export function rahContent(pagesBuild: boolean): Plugin {
  let root: string

  return {
    name: 'rah-content',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      if (id === contentModule) return resolvedModule
    },
    async load(id) {
      if (id !== resolvedModule) return
      const source = resolve(root, memoriesFile)
      this.addWatchFile(source)
      const records: Memory[] = JSON.parse(await readFile(source, 'utf8'))
      if (!pagesBuild) {
        const localRecords = records.map(({ localImage, ...record }) => {
          const image = availableLocalPhoto(resolve(root, 'public'), localImage)
          return image ? { ...record, image, imageAlt: `Event photo from ${record.title}` } : record
        })
        return `export const memories = ${JSON.stringify(localRecords)};`
      }

      const assets = new Map<string, { source: string; compress: boolean }>()
      function addAsset(source: string, photo = false) {
        if (!/^(?:[\w.-]+\/)*[\w.-]+$/.test(source) || source.split('/').some((part) => part === '..' || part === '.')) {
          throw new Error(`Invalid keepsake asset path: ${source}`)
        }
        if (source.startsWith(usbOnly)) throw new Error(`USB-only files cannot be published: ${source}`)
        const compress = photo && rasterPhoto.test(source)
        const fileName = compress ? `web-photos/${source}.webp` : source
        assets.set(fileName, { source, compress })
        return fileName
      }

      const webRecords = records.map((record): Memory => {
        const { id, title, semester, date, endDate, image, imageAlt, featured } = record
        const photo = { id, title, semester, date, endDate, image: addAsset(image, true), imageAlt, featured }
        if (!record.tribute) return photo
        const { audio, video, captions, videoDurationSeconds, transcript } = record
        const media = forWeb({ audio, video, captions, videoDurationSeconds })
        for (const field of ['audio', 'video', 'captions'] as const) {
          if (media[field]) media[field] = addAsset(media[field])
        }
        return { ...media, ...photo, tribute: true, transcript }
      })

      // Emit only what the public version references. The USB builds use the originals.
      for (const [fileName, { source, compress }] of assets) {
        let bytes = await readFile(resolve(root, 'public', source))
        if (compress) {
          const image = sharp(bytes)
          const metadata = await image.metadata()
          const webp = await image.autoOrient().resize(maximumWebPhotoEdge, maximumWebPhotoEdge, {
            fit: 'inside',
            withoutEnlargement: true,
          }).webp({ quality: 79 }).toBuffer()
          const keepSmallerWebp = extname(source).toLowerCase() === '.webp' &&
            metadata.width <= maximumWebPhotoEdge && metadata.height <= maximumWebPhotoEdge &&
            !metadata.exif && !metadata.xmp && bytes.length <= webp.length
          if (!keepSmallerWebp) bytes = webp
        }
        this.emitFile({ type: 'asset', fileName, source: bytes })
      }
      return `export const memories = ${JSON.stringify(webRecords)};`
    },
  }
}
