import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { GatheringScreen } from './screens/Gathering'
import { InvitationScreen } from './screens/Invitation'
import { Plans } from './screens/Plans'
import { World } from './screens/World'

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<World />} />
        <Route path="invite/:gatheringId/:inviteId" element={<InvitationScreen />} />
        <Route path="plans/:id" element={<GatheringScreen />} />
        <Route path="plans" element={<Plans />} />
        <Route path="orbit" element={<Placeholder title="Orbit" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

function Placeholder({ title }: { title: string }) {
  return (
    <section className="placeholder-screen">
      <h1>{title}</h1>
      <p>This screen is reserved for a later milestone.</p>
    </section>
  )
}
