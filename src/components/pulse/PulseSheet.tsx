import { useState } from 'react'
import { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup } from 'lucide-react'
import { intents, type Intent } from '../../data/world'
import { useHereStore } from '../../store/useHereStore'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'

const icons = { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup }

export function PulseSheet({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const draftIntent = useHereStore((state) => state.draftIntent)
  const saveDraftIntent = useHereStore((state) => state.saveDraftIntent)
  const [intent, setIntent] = useState<Intent | null>(draftIntent)
  const selected = intents.find(({ label }) => label === intent)

  return (
    <BottomSheet title="What feels good right now?" onClose={onClose}>
      <p className="sheet-intro">Choose one temporary intent for your Pulse draft.</p>
      <fieldset className="intent-grid">
        <legend className="sr-only">Pulse intent</legend>
        {intents.map(({ label, description, icon }) => {
          const Icon = icons[icon]
          return (
            <label className={label === 'Anything' ? 'intent-option intent-option--wildcard' : 'intent-option'} key={label}>
              <input
                type="radio"
                name="pulse-intent"
                value={label}
                checked={intent === label}
                onChange={() => setIntent(label)}
              />
              <span className="intent-tile">
                <Icon size={21} aria-hidden="true" />
                <strong>{label}</strong>
                {description && <span>{description}</span>}
              </span>
            </label>
          )
        })}
        <p className="intent-summary" aria-live="polite">
          {selected && <><strong>Selected</strong> {selected.label}{selected.description && ` · ${selected.description}`}</>}
        </p>
        <p className="intent-privacy">Your draft stays on this device.</p>
      </fieldset>
      <Button
        className="sheet-action"
        disabled={!intent}
        onClick={() => {
          if (intent) {
            saveDraftIntent(intent)
            onSave()
          }
        }}
      >
        Save draft
      </Button>
    </BottomSheet>
  )
}
