import { useState } from 'react'
import { WorldConstellation } from '../components/constellation/WorldConstellation'
import { PulseSheet } from '../components/pulse/PulseSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { worldPeople } from '../data/world'
import { useHereStore } from '../store/useHereStore'

export function World() {
  const { worldView, selectedPersonId, toggleWorldView, selectPerson } = useHereStore()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const selected = worldPeople.find((person) => person.id === selectedPersonId)

  return (
    <section className="world">
      <div className="world-scroll">
        <div className="world-content">
          <div className="world-tools">
            <div className="world-eyebrow">
              <span aria-hidden="true">+</span>
              <span>World dispatch</span>
            </div>
            <button className="view-toggle" type="button" onClick={toggleWorldView}>
              {worldView === 'spatial' ? 'View as list' : 'View constellation'}
            </button>
          </div>

          <div className="world-object">
            <header className="world-header">
              <span className="world-mark" aria-hidden="true">+</span>
              <div>
                <h1>HERE</h1>
                <p>Friday · 6:42 PM</p>
              </div>
              <StatusChip>Simulation</StatusChip>
            </header>
            <p className="world-legend">
              Filled = open · outline = forming · peach = shared intent. Rings show trust, never distance.
            </p>
            <WorldConstellation view={worldView} selectedId={selectedPersonId} onSelect={selectPerson} />
            <div className="world-headline">
              <h2>Open a door</h2>
              <p>{worldPeople.length} people are open · 1 quiet opportunity forming</p>
            </div>
          </div>

          <div className="world-context" aria-live="polite">
            {selected ? (
              <>
                <h2>{selected.name} is open</h2>
                <p>{selected.activity} · {selected.availability}<br />{selected.relationship}</p>
              </>
            ) : (
              <>
                <h2>Your people, in motion.</h2>
                <p>Only friends and selected friends-of-friends can see your Pulse. Your exact location stays private.</p>
              </>
            )}
          </div>
        </div>
      </div>
      <Button
        className="world-action"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          setAnnouncement('')
          setSheetOpen(true)
        }}
      >
        I'm open
      </Button>
      <p className="sr-only" role="status">{announcement}</p>
      {sheetOpen && (
        <PulseSheet
          onClose={() => setSheetOpen(false)}
          onSave={() => {
            setSheetOpen(false)
            setAnnouncement('Pulse draft saved.')
          }}
        />
      )}
    </section>
  )
}
