// Location state set when a logged-out user is sent to /login, so they can return afterwards
export interface RedirectState {
  from?: string
}

export function getRedirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') {
    // Only allow in-app paths, never another site
    if (state.from.startsWith('/') && !state.from.startsWith('//')) return state.from
  }
  return '/'
}
