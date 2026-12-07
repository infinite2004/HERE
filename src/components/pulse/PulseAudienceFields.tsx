import { pulseAudienceLabels, type PulseAudience } from '../../data/pulse'

const choices = [
  { value: 'friends', description: 'People you and they have both confirmed as friends.' },
  { value: 'friends-of-friends', description: 'Also include people connected through one confirmed friend.' },
] as const

export function PulseAudienceFields({ audience, onChange }: {
  audience: PulseAudience
  onChange: (audience: PulseAudience) => void
}) {
  return (
    <div className="pulse-audience">
      <svg className="pulse-audience-rings" viewBox="0 0 140 100" aria-hidden="true">
        <circle cx="70" cy="50" r="45" className={audience === 'friends-of-friends' ? 'pulse-ring--selected' : undefined} />
        <circle cx="70" cy="50" r="29" className="pulse-ring--selected" />
        <circle cx="70" cy="50" r="9" className="pulse-ring--self" />
      </svg>
      <fieldset className="pulse-audience-options">
        <legend className="sr-only">Pulse audience</legend>
        {choices.map(({ value, description }) => (
          <label className="pulse-audience-option" key={value}>
            <input type="radio" name="pulse-audience" checked={audience === value} onChange={() => onChange(value)} />
            <span><strong>{pulseAudienceLabels[value]}</strong><small>{description}</small></span>
          </label>
        ))}
      </fieldset>
      <p className="intent-privacy">Only your chosen audience can see your intent and timing. Your exact location stays private.</p>
    </div>
  )
}
