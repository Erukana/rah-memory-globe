export const usbOnly = 'usb-only/'

export interface MediaEntry {
  image?: string
  audio?: string
  video?: string
  captions?: string
  videoDurationSeconds?: number
}

export function forWeb(entry: MediaEntry): MediaEntry {
  const { video, captions, videoDurationSeconds, ...copy } = entry
  const shortVideo = video && !video.startsWith(usbOnly) && typeof videoDurationSeconds === 'number' &&
    Number.isFinite(videoDurationSeconds) && videoDurationSeconds > 0 && videoDurationSeconds <= 30

  return shortVideo
    ? { ...copy, video, ...(captions && !captions.startsWith(usbOnly) ? { captions } : {}) }
    : copy
}
