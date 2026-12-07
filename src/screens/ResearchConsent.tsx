import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useHereStore } from '../store/useHereStore'

export function ResearchConsent() {
  const { researchConsentStartedAt, setResearchConsent } = useHereStore()
  const permitted = researchConsentStartedAt !== null

  return (
    <section className="dispatch-screen">
      <header>
        <h1>Research privacy</h1>
        <p>In a usability test, you can allow HERE to record actions such as opening a Pulse or reviewing an Opportunity.</p>
      </header>
      <article className="opportunity-card">
        <h2>Anonymous usability events</h2>
        <p>The log contains action names and elapsed seconds. It stays on this device and can be exported by the researcher running your test.</p>
        <p>Your choices, feedback, and identity are excluded. You can turn recording off and clear the log at any time.</p>
        <p role="status">{permitted ? 'Recording is on.' : 'Recording is off.'}</p>
        <Button variant={permitted ? 'secondary' : 'primary'} onClick={() => setResearchConsent(!permitted)}>
          {permitted ? 'Turn off and clear events' : 'Allow anonymous events'}
        </Button>
      </article>
      <Link to="/" className="button button--secondary">Back to World</Link>
    </section>
  )
}
