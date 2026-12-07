import { useEffect, useRef, useState } from 'react'
import { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup } from 'lucide-react'
import { isPulseTimingValid } from '../../data/pulse'
import { PulseAudienceFields } from './PulseAudienceFields'
import { PulseTimingFields } from './PulseTimingFields'
import { getParticipantName } from '../../data/gatherings'
import { intents } from '../../data/world'
import { prototypeNow, useHereStore } from '../../store/useHereStore'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'

const icons = { Coffee, Dices, Footprints, Hammer, Laptop, Music2, Soup }

export function PulseSheet({ onClose, editing = false, originalStart, preferredPerson }: {
  onClose: () => void
  editing?: boolean
  originalStart?: number
  preferredPerson?: string
}) {
  const editDraft = useHereStore((state) => editing ? state.editDraft : null)
  const changeEdit = useHereStore((state) => state.changePulseEdit)
  const saveEdit = useHereStore((state) => state.savePulseEdit)
  const discardEdit = useHereStore((state) => state.discardPulseEdit)
  const draftIntent = useHereStore((state) => state.draftIntent)
  const draftTiming = useHereStore((state) => state.draftTiming)
  const saveTiming = useHereStore((state) => state.saveDraftTiming)
  const draftAudience = useHereStore((state) => state.draftAudience)
  const saveAudience = useHereStore((state) => state.saveDraftAudience)
  const activatePulse = useHereStore((state) => state.activatePulse)
  const [error, setError] = useState('')
  const saveDraftIntent = useHereStore((state) => state.saveDraftIntent)
  const [step, setStep] = useState<'intent' | 'timing' | 'audience'>('intent')
  const intent = editDraft?.intent ?? draftIntent
  const timing = editDraft?.timing ?? draftTiming
  const audience = editDraft?.audience ?? draftAudience
  const scrollPositions = useRef({ intent: 0, timing: 0, audience: 0 })
  function goTo(next: typeof step) {
    scrollPositions.current[step] = dialog.current?.scrollTop ?? 0
    setStep(next)
  }
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = scrollPositions.current[step]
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
        <p className="sheet-intro">{editing
          ? 'Your current Pulse stays in effect while you edit.'
          : preferredPerson ? `Looking for a chance to meet ${getParticipantName(preferredPerson)}.`
            : 'Choose one temporary intent. You can change it before going live.'}</p>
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
                  onChange={() => editing ? changeEdit({ intent: label }) : saveDraftIntent(label)}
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
        <div className={editing ? 'pulse-actions' : 'pulse-actions pulse-actions--single'}>
          {editing && <Button variant="secondary" onClick={() => {
            discardEdit()
            onClose()
          }}>Discard changes</Button>}
          <Button disabled={!intent} onClick={() => goTo('timing')}>Continue</Button>
        </div>
      </> : step === 'timing' ? <>
        <p className="sheet-intro">Set your live window. Your Pulse will end automatically.</p>
        <PulseTimingFields timing={timing} error={error} originalStart={originalStart} onChange={(next) => {
          if (editing) changeEdit({ timing: next })
          else saveTiming(next)
          setError('')
        }} />
        <div className="pulse-actions">
          <Button variant="secondary" onClick={() => goTo('intent')}>Back</Button>
          <Button onClick={() => {
            if (!isPulseTimingValid(timing, prototypeNow())) {
              setError('Choose a future start within the next 24 hours.')
              return
            }
            goTo('audience')
          }}>Continue</Button>
        </div>
      </> : <>
        <p className="sheet-intro">Pulse visibility is based on confirmed friendships.</p>
        <PulseAudienceFields audience={audience} onChange={(next) => editing ? changeEdit({ audience: next }) : saveAudience(next)} />
        <div className="pulse-actions">
          <Button variant="secondary" onClick={() => goTo('timing')}>Back</Button>
          <Button onClick={() => {
            if (editing ? saveEdit() : activatePulse(preferredPerson)) onClose()
            else {
              setError('Choose a live window that ends in the future, then try again.')
              goTo('timing')
            }
          }}>{editing ? 'Save changes' : timing.start === 'now' ? 'Go live' : 'Schedule Pulse'}</Button>
        </div>
      </>}
    </BottomSheet>
  )
}
