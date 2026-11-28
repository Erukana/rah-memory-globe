import { assetUrl } from '../utils/globe'

interface MemoryMediaProps {
  audio?: string
  video?: string
  captions?: string
  transcript?: string
  title: string
}

export function MemoryMedia({ audio, video, captions, transcript, title }: MemoryMediaProps) {
  if (!audio && !video) return null
  return (
    <div className="media-block">
      {audio && <audio key={audio} controls preload="none" aria-label={`Audio for ${title}`} src={assetUrl(audio)} />}
      {video && (
        <video key={video} controls playsInline preload="none" aria-label={`Video for ${title}`} src={assetUrl(video)}>
          {captions && <track kind="captions" src={assetUrl(captions)} srcLang="en" label="English" default />}
        </video>
      )}
      {transcript && <details><summary>Transcript</summary><p>{transcript}</p></details>}
    </div>
  )
}
