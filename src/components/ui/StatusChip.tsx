import type { ReactNode } from 'react'

export function StatusChip({ children, tone = 'neutral' }: {
  children: ReactNode
  tone?: 'neutral' | 'available' | 'relationship'
}) {
  return <span className={`status-chip status-chip--${tone}`}>{children}</span>
}
