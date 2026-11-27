import { Spinner } from './Spinner'

export function FullPageLoader() {
  return (
    <div className="grid min-h-svh place-items-center">
      <Spinner size="large" />
    </div>
  )
}
