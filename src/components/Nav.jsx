import { NavLink } from 'react-router-dom'

export default function Nav() {
  return (
    <nav className="shop-nav">
      <NavLink to="/" className="brand" end>
        Rapid<span className="dot">Wrench</span>
      </NavLink>
      <div className="links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Request
        </NavLink>
        <NavLink to="/status" className={({ isActive }) => (isActive ? 'active' : '')}>
          Track Job
        </NavLink>
        <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')}>
          Shop View
        </NavLink>
      </div>
    </nav>
  )
}
