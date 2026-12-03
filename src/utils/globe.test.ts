import memories from '../data/memories.json'
import config from '../data/config.json'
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

  it('shows only the current semester even with 252 events across seven terms', () => {
    const events = filterMemories(memories as Memory[], 'Fall 2023')
    expect(events).toHaveLength(36)
    const fall2025 = filterMemories(memories as Memory[], 'Fall 2025')
    expect(fall2025).toHaveLength(34)
    expect(fall2025.filter((event) => event.date === '2025-10-24').map((event) => event.title))
      .toEqual(['Haunted Student Center 2025', 'Navratri Night'])
    expect(filterMemories(memories as Memory[], 'Fall 2026')).toHaveLength(35)
    const fullSchedule = config.semesters.flatMap((semester) =>
      events.map((event) => ({ ...event, id: `${semester}-${event.id}`, semester })),
    )
    expect(fullSchedule).toHaveLength(252)
    for (const semester of config.semesters) {
      const filtered = filterMemories(fullSchedule, semester)
      expect(filtered).toHaveLength(36)
      expect(filtered.every((event) => event.semester === semester)).toBe(true)
    }
  })

  it('keeps configured terms and media consistent', () => {
    for (const memory of memories as Memory[]) {
      expect(config.semesters).toContain(memory.semester)
      expect(memory.imageAlt.trim()).not.toBe('')
      const assets = memory.tribute ? [memory.image, memory.audio, memory.video, memory.captions] : [memory.image]
      for (const path of assets) {
        if (!path) continue
        expect(path).toMatch(/^(?:[\w.-]+\/)+[\w.-]+$/)
        expect(path).not.toContain('..')
        if (path !== memory.image && path.startsWith(usbOnly)) continue
        expect(existsSync(resolve('public', path)), path).toBe(true)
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
