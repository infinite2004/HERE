import { motion, useReducedMotion } from 'motion/react'
import type { WorldPerson } from '../../data/world'
import { PersonNode } from './PersonNode'

export function WorldConstellation({ view, people, selectedId, onSelect, selfStatus, live, showForming }: {
  view: 'spatial' | 'list'
  people: WorldPerson[]
  selectedId: string | null
  onSelect: (id: string) => void
  selfStatus: string
  live: boolean
  showForming: boolean
}) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={`constellation constellation--${view}`}
      role="group"
      aria-label="Simulated people and availability"
      initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}
    >
      {view === 'spatial' && (
        <svg className="constellation__lines" viewBox="0 0 354 278" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="177" cy="112" r="109" />
          <circle cx="178" cy="111" r="74" className="constellation__inner-ring" />
          <path d="M118 59 193 5 M201 90 272 113" className="constellation__edge" />
          <path d="M102 187 176 220" className="constellation__edge constellation__edge--shared" />
        </svg>
      )}
      {people.map((person) => (
        <PersonNode
          key={person.id}
          person={person}
          selected={selectedId === person.id}
          onSelect={() => onSelect(person.id)}
        />
      ))}
      <div className={`constellation__marker constellation__marker--self${live ? ' constellation__marker--live' : ''}`}>
        <span aria-hidden="true" />
        <p><strong>You</strong><br />{selfStatus}</p>
      </div>
      {showForming && <div className="constellation__marker constellation__marker--forming">
        <span aria-hidden="true" />
        <p>Forming<br />Not open yet</p>
      </div>}
    </motion.div>
  )
}
