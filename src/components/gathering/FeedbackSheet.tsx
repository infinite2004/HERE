import { useState } from 'react'
import { getParticipantName, type GatherAgain } from '../../data/gatherings'
import { useHereStore } from '../../store/useHereStore'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'

const options: { value: GatherAgain; label: string }[] = [
  { value: 'no', label: 'No' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'yes', label: 'Yes' },
  { value: 'definitely', label: 'Definitely' },
]

export function FeedbackSheet({ gatheringId, participantIds, onClose }: {
  gatheringId: string
  participantIds: string[]
  onClose: () => void
}) {
  const saveFeedback = useHereStore((state) => state.saveFeedback)
  const [attended, setAttended] = useState<boolean | null>(null)
  const [again, setAgain] = useState<GatherAgain>()
  const [reconnectWith, setReconnectWith] = useState<string[]>([])

  return (
    <BottomSheet title={attended === false ? 'You didn’t attend' : 'A private check-in'} onClose={onClose}>
      <p className="sheet-intro">Only you can see your answers. You can skip any question.</p>
      <div className="opportunity-review">
        <fieldset className="feedback-options">
          <legend>Did you attend?</legend>
          <label><input type="radio" name="attended" checked={attended === true} onChange={() => setAttended(true)} />Yes</label>
          <label><input type="radio" name="attended" checked={attended === false} onChange={() => setAttended(false)} />No</label>
        </fieldset>
        {attended !== false && (
          <fieldset className="feedback-options">
            <legend>Would you do something like this again?</legend>
            {options.map(({ value, label }) => (
              <label key={value}><input type="radio" name="gather-again" checked={again === value} onChange={() => setAgain(value)} />{label}</label>
            ))}
          </fieldset>
        )}
        {attended === true && (
          <fieldset className="feedback-options">
            <legend>Who would you gladly meet again?</legend>
            {participantIds.filter((id) => id !== 'you').map((id) => (
              <label key={id}><input
                type="checkbox"
                checked={reconnectWith.includes(id)}
                onChange={() => setReconnectWith((list) => list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id])}
              />{getParticipantName(id)}</label>
            ))}
          </fieldset>
        )}
      </div>
      <div className="pulse-actions">
        <Button variant="secondary" onClick={() => {
          saveFeedback(gatheringId, { status: 'skipped' })
          onClose()
        }}>Skip</Button>
        <Button onClick={() => {
          saveFeedback(gatheringId, { status: 'saved', attended, again, reconnectWith })
          onClose()
        }}>Done</Button>
      </div>
    </BottomSheet>
  )
}
