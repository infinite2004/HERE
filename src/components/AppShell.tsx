import { NavLink, Outlet, useLocation } from 'react-router-dom'

const tabs = [
  { path: '/', label: 'World' },
  { path: '/plans', label: 'Plans' },
  { path: '/orbit', label: 'Orbit' },
]

export function AppShell() {
  const { pathname } = useLocation()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main" tabIndex={-1} key={pathname}>
        <Outlet />
      </main>
      <nav className="bottom-nav" aria-label="Main navigation">
        {tabs.map(({ path, label }) => (
          <NavLink key={path} to={path} end={path === '/'}>{label}</NavLink>
        ))}
      </nav>
    </div>
  )
}
