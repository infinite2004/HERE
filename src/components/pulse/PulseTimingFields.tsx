import { useState } from 'react'
import { prototypeNow } from '../../store/useHereStore'
import { formatPulseTime, getPresetStart, isPulseTimingValid, pulseDurations, type PulseStart, type PulseTiming } from '../../data/pulse'

const startOptions: { value: PulseStart; label: string }[] = [
  { value: 'now', label: 'Now' },
  { value: 'later', label: 'Later today' },
  { value: 'tomorrow', label: 'Tomorrow' },
]

export function PulseTimingFields({ timing, onChange, error, originalStart }: {
  timing: PulseTiming
  onChange: (timing: PulseTiming) => void
  error: string
  originalStart?: number
}) {
  const [openedAt] = useState(prototypeNow)
  const valid = isPulseTimingValid(timing, openedAt)
  const startsAt = timing.scheduledAt ?? Math.min(originalStart ?? openedAt, openedAt)
  const endsAt = startsAt + timing.duration * 60_000

  return (
    <div className="pulse-fields">
      <fieldset className="pulse-start-options">
        <legend className="sr-only">Start time</legend>
        {startOptions.map(({ value, label }) => (
          <label className="pulse-start-option" key={value}>
            <input
              type="radio"
              name="pulse-start"
              checked={timing.start === value}
              onChange={() => {
                onChange({ ...timing, start: value, scheduledAt: getPresetStart(value, prototypeNow()) })
              }}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {timing.start !== 'now' && (
        <label className="pulse-time">
          Start time
          <input
            type="time"
            required
            value={timing.scheduledAt === null ? '' : toLocalTime(timing.scheduledAt)}
            onChange={(event) => {
              const date = new Date(prototypeNow())
              if (timing.start === 'tomorrow') date.setDate(date.getDate() + 1)
              const [hour, minute] = event.currentTarget.value.split(':').map(Number)
              date.setHours(hour, minute, 0, 0)
              onChange({ ...timing, scheduledAt: Number.isFinite(date.getTime()) ? date.getTime() : null })
            }}
          />
        </label>
      )}
      <label className="pulse-duration">
        How long are you open?
        <input
          type="range"
          min={0}
          max={pulseDurations.length - 1}
          value={pulseDurations.indexOf(timing.duration)}
          aria-valuetext={`${timing.duration} minutes`}
          onChange={(event) => onChange({ ...timing, duration: pulseDurations[event.currentTarget.valueAsNumber] })}
        />
      </label>
      <p className="pulse-window" aria-live="polite">
        <strong>{timing.duration} minutes</strong>
        {valid && <span>Starts {timing.start === 'now' && !originalStart ? 'now' : `at ${formatPulseTime(startsAt)}`} · Ends about {formatPulseTime(endsAt)}</span>}
      </p>
      {(error || !valid) && <p className="pulse-error" role="alert">{error || 'Choose a future start within the next 24 hours.'}</p>}
    </div>
  )
}

function toLocalTime(timestamp: number) {
  const date = new Date(timestamp)
  return [date.getHours(), date.getMinutes()].map((value) => String(value).padStart(2, '0')).join(':')
}
