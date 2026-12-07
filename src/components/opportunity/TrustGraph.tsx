import { useState } from 'react'
import { worldPeople, type WorldPerson } from '../../data/world'

export function TrustGraph({ participantIds }: { participantIds: readonly string[] }) {
  const [listView, setListView] = useState(false)
  const participants = participantIds
    .map((id) => worldPeople.find((person) => person.id === id))
    .filter((person): person is WorldPerson => Boolean(person))
  const names = ['You', ...participants.map((person) => person.name)]

  return (
    <section className="trust-graph" aria-label="How you are connected">
      <div className="trust-graph-heading">
        <h3>Why these people?</h3>
        <button className="view-toggle" type="button" onClick={() => setListView(!listView)}>
          {listView ? 'Show graph' : 'Show relationship list'}
        </button>
      </div>
      {!listView && (
        <div className="trust-graph-nodes" aria-hidden="true">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 10H100" />
          </svg>
          {names.map((name) => <span key={name}>{name}</span>)}
        </div>
      )}
      <ul className={listView ? 'trust-graph-list' : 'sr-only'}>
        {participants.map((person) => (
          <li key={person.id}>{person.name} · {person.relationship}</li>
        ))}
      </ul>
      <p>These are your relationship paths. Meet at the public venue shown.</p>
    </section>
  )
}
