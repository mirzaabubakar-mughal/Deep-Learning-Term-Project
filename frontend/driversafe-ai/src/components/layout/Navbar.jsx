import { Link, NavLink } from 'react-router-dom';
import EyeIcon from '../common/EyeIcon.jsx';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  return (
    <header className="nav">
      <Link to="/" className="brand">
        <span className="logo">
          <EyeIcon />
        </span>
        DriveSafe AI
      </Link>
      <nav className="links" aria-label="Main">
        {LINKS.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'on' : '')}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
