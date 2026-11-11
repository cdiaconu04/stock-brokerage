export const TOKEN_STORAGE_KEY = 'brokerage.authToken'

// localStorage can throw (private mode, blocked storage); fall back to an in-memory session
export const tokenStorage = {
  get(): string | null {
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY)
    } catch {
      return null
    }
  },

  set(token: string) {
    try {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } catch {
      // Session will last until the page is reloaded
    }
  },

  clear() {
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {
      // Nothing stored
    }
  },
}
