import type { ReactNode } from 'react'

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice notice-warn" role="status">
      <span className="notice-dot" />
      {children}
    </div>
  )
}
