import { useEffect, useRef, useState } from 'react'
import { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup } from 'lucide-react'
import { isPulseTimingValid } from '../../data/pulse'
import { PulseAudienceFields } from './PulseAudienceFields'
import { PulseTimingFields } from './PulseTimingFields'
import { intents } from '../../data/world'
import { useHereStore } from '../../store/useHereStore'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'

const icons = { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup }

export function PulseSheet({ onClose }: { onClose: () => void }) {
  const intent = useHereStore((state) => state.draftIntent)
  const timing = useHereStore((state) => state.draftTiming)
  const saveTiming = useHereStore((state) => state.saveDraftTiming)
  const audience = useHereStore((state) => state.draftAudience)
  const saveAudience = useHereStore((state) => state.saveDraftAudience)
  const activatePulse = useHereStore((state) => state.activatePulse)
  const [error, setError] = useState('')
  const saveDraftIntent = useHereStore((state) => state.saveDraftIntent)
  const [step, setStep] = useState<'intent' | 'timing' | 'audience'>('intent')
  const intentScroll = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = step === 'intent' ? intentScroll.current : 0
  }, [step])
  const title = {
    intent: 'What feels good right now?',
    timing: 'When should this begin?',
    audience: 'Who can see your Pulse?',
  }[step]
  const selected = intents.find(({ label }) => label === intent)

  return (
    <BottomSheet
      ref={dialog}
      title={title}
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
      </> : step === 'timing' ? <>
        <p className="sheet-intro">Set your live window. Your Pulse will end automatically.</p>
        <PulseTimingFields timing={timing} error={error} onChange={(next) => {
          saveTiming(next)
          setError('')
        }} />
        <div className="pulse-actions">
          <Button variant="secondary" onClick={() => setStep('intent')}>Back</Button>
          <Button onClick={() => {
            if (!isPulseTimingValid(timing, Date.now())) {
              setError('Choose a future start within the next 24 hours.')
              return
            }
            setStep('audience')
          }}>Continue</Button>
        </div>
      </> : <>
        <p className="sheet-intro">Pulse visibility is based on confirmed friendships.</p>
        <PulseAudienceFields audience={audience} onChange={saveAudience} />
        <div className="pulse-actions">
          <Button variant="secondary" onClick={() => setStep('timing')}>Back</Button>
          <Button onClick={() => {
            if (activatePulse()) onClose()
            else {
              setError('Review your start time and try again.')
              setStep('timing')
            }
          }}>{timing.start === 'now' ? 'Go live' : 'Schedule Pulse'}</Button>
        </div>
      </>}
    </BottomSheet>
  )
}
