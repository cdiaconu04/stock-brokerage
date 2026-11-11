declare global {
  interface ImportMetaEnv {
    // Backend base URL, e.g. https://api.example.com (defaults to http://localhost:8080)
    readonly VITE_API_URL?: string
  }
}

export {}
