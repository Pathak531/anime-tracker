/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_SOCKET_URL: string
  readonly VITE_TMDB_API_KEY: string
  readonly VITE_TMDB_BASE_URL: string
  readonly VITE_TMDB_IMAGE_BASE_URL: string
  readonly VITE_JIKAN_API_URL: string
  readonly VITE_GA_TRACKING_ID: string
  readonly VITE_ENABLE_AI_RECOMMENDATIONS: string
  readonly VITE_ENABLE_SOCKET_FEATURES: string
  readonly VITE_ENABLE_PUSH_NOTIFICATIONS: string
  readonly VITE_APP_NAME: string
  readonly VITE_APP_VERSION: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
