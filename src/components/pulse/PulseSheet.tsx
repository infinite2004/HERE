import { useEffect, useRef, useState } from 'react'
import { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup } from 'lucide-react'
import { intents, type Intent } from '../../data/world'
import { useHereStore } from '../../store/useHereStore'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'

const icons = { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup }

export function PulseSheet({ onClose }: { onClose: () => void }) {
  const draftIntent = useHereStore((state) => state.draftIntent)
  const saveDraftIntent = useHereStore((state) => state.saveDraftIntent)
  const [step, setStep] = useState<'intent' | 'timing'>('intent')
  const intent: Intent | null = draftIntent
  const intentScroll = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = step === 'intent' ? intentScroll.current : 0
  }, [step])
  const selected = intents.find(({ label }) => label === intent)

  return (
    <BottomSheet
      ref={dialog}
      title={step === 'intent' ? 'What feels good right now?' : 'When should this begin?'}
      onClose={onClose}
    >
      {step === 'intent' ? <>
      <p className="sheet-intro">Choose one temporary intent. You can change it before going live.</p>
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
                onChange={() => saveDraftIntent(label)}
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
          intentScroll.current = dialog.current?.scrollTop ?? 0
          setStep('timing')
        }}
      >
        Continue
      </Button>
      </> : <>
        <p className="sheet-intro">Your {intent} intent is saved on this device. Timing controls are coming next.</p>
        <Button variant="secondary" className="sheet-action" onClick={() => setStep('intent')}>Back</Button>
      </>}
    </BottomSheet>
  )
}
