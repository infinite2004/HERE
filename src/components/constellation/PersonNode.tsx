import type { CSSProperties } from 'react'
import type { WorldPerson } from '../../data/world'

export function PersonNode({ person, selected, onSelect }: {
  person: WorldPerson
  selected: boolean
  onSelect: () => void
}) {
  const style = {
    '--node-x': `${person.position.x / 354 * 100}%`,
    '--node-y': `${person.position.y / 278 * 100}%`,
    '--node-size': `${person.diameter}px`,
  } as CSSProperties

  return (
    <button
      type="button"
      className={`person-node person-node--${person.tone}`}
      aria-pressed={selected}
      onClick={onSelect}
      style={style}
    >
      <span className="person-node__signal" aria-hidden="true" />
      <span className="person-node__label">
        <strong>{person.name}</strong>
        <span>{person.activity} · {person.availability}</span>
      </span>
    </button>
  )
}
