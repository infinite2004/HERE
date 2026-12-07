import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { GatheringScreen } from './screens/Gathering'
import { InvitationScreen } from './screens/Invitation'
import { Orbit } from './screens/Orbit'
import { ResearchConsent } from './screens/ResearchConsent'
import { Researcher } from './screens/Researcher'
import { Relationship } from './screens/Relationship'
import { Plans } from './screens/Plans'
import { World } from './screens/World'

export function App() {
  return (
    <Routes>
      <Route path="research" element={<Researcher />} />
      <Route element={<AppShell />}>
        <Route path="research-privacy" element={<ResearchConsent />} />
        <Route index element={<World />} />
        <Route path="invite/:gatheringId/:inviteId" element={<InvitationScreen />} />
        <Route path="plans/:id" element={<GatheringScreen />} />
        <Route path="plans" element={<Plans />} />
        <Route path="orbit/:id" element={<Relationship />} />
        <Route path="orbit" element={<Orbit />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
