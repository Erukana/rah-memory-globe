/// <reference types="vite/client" />

declare const __RAH_SINGLE_FILE__: boolean

interface Window {
  __RAH_OFFLINE_ASSETS__?: Record<string, string>
}
