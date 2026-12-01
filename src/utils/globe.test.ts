import memories from '../data/memories.json'
import config from '../data/config.json'
import messages from '../data/messages.json'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fibonacciSphere, filterMemories } from './globe'
import type { Memory } from '../types/memory'
import { forWeb, usbOnly } from '../../scripts/web-media'

describe('fibonacciSphere', () => {
  it('returns the requested number of evenly bounded points', () => {
    const points = fibonacciSphere(64, 5)
    expect(points).toHaveLength(64)
    for (const [x, y, z] of points) {
      expect(Math.sqrt(x * x + y * y + z * z)).toBeCloseTo(5, 5)
    }
  })
})

describe('memory content', () => {
  it('uses unique ids and has a tribute tile', () => {
    const typedMemories = memories as Memory[]
    expect(new Set(typedMemories.map((memory) => memory.id)).size).toBe(typedMemories.length)
    expect(typedMemories.some((memory) => memory.tribute)).toBe(true)
  })

  it('filters by semester and category', () => {
    const filtered = filterMemories(memories as Memory[], 'The RAH Family', 'Fall 2024')
    expect(filtered).toHaveLength(1)
    expect(filtered[0].id).toBe('fall-2024-02')
  })

  it('keeps configured terms, categories and media consistent', () => {
    for (const memory of memories) {
      expect(config.semesters).toContain(memory.semester)
      expect(config.categories).toContain(memory.category)
      expect(memory.imageAlt.trim()).not.toBe('')
    }
    const photoMemoryIds = new Set((memories as Memory[]).filter((memory) => !memory.tribute).map((memory) => memory.id))
    for (const note of messages) expect(photoMemoryIds.has(note.memoryId)).toBe(true)
    for (const entry of [...memories, ...messages]) {
      for (const field of ['image', 'audio', 'video', 'captions'] as const) {
        if (!(field in entry)) continue
        const path = (entry as Memory)[field]
        expect(path).toMatch(/^(?:[\w.-]+\/)+[\w.-]+$/)
        expect(path).not.toContain('..')
        if ((field === 'video' || field === 'captions') && path?.startsWith(usbOnly)) continue
        expect(existsSync(resolve('public', path!)), path).toBe(true)
      }
    }
  })
})

describe('web video policy', () => {
  const clip = { audio: 'audio/sample.wav', video: 'videos/sample.webm', captions: 'videos/sample.vtt' }

  it.each([undefined, 0, 31])('keeps video and captions USB-only with duration %s', (videoDurationSeconds) => {
    const source = { ...clip, videoDurationSeconds }
    expect(forWeb(source)).toEqual({ audio: clip.audio })
    expect(source.video).toBe(clip.video)
  })

  it('includes a short video with a declared duration', () => {
    expect(forWeb({ ...clip, videoDurationSeconds: 30 })).toEqual(clip)
  })

  it('keeps local-only files out regardless of the video duration', () => {
    expect(forWeb({ ...clip, video: 'usb-only/farewell.mp4', videoDurationSeconds: 15 })).toEqual({ audio: clip.audio })
    expect(forWeb({ ...clip, captions: 'usb-only/farewell.vtt', videoDurationSeconds: 15 })).toEqual({ audio: clip.audio, video: clip.video })
  })
})
