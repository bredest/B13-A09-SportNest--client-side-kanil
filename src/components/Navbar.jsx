import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../lib/auth';
import { Menu, X, ChevronDown, User, LogOut, LayoutDashboard, CalendarCheck } from 'lucide-react';

const Navbar = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">Sport<span className="logo-accent">Nest</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="nav-links">
          <li><NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink></li>
          <li><NavLink to="/facilities" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Facilities</NavLink></li>
          {user && (
            <li><NavLink to="/bookings" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>My Bookings</NavLink></li>
          )}
          {isAdmin && (
            <li><NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink></li>
          )}
        </ul>

        {/* Auth Section */}
        <div className="nav-auth">
          {user ? (
            <div className="user-dropdown">
              <button className="user-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <img
                  src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`}
                  alt={user.name}
                  className="user-avatar"
                />
                <span className="user-name">{user.name?.split(' ')[0]}</span>
                <ChevronDown size={16} className={`chevron ${dropdownOpen ? 'rotated' : ''}`} />
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <User size={16} /> Profile
                  </Link>
                  <Link to="/bookings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <CalendarCheck size={16} /> My Bookings
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                      <LayoutDashboard size={16} /> Admin Panel
                    </Link>
                  )}
                  <hr className="dropdown-divider" />
                  <button className="dropdown-item logout-item" onClick={handleSignOut}>
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <NavLink to="/" end className="mobile-link" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/facilities" className="mobile-link" onClick={() => setMenuOpen(false)}>Facilities</NavLink>
          {user && <NavLink to="/bookings" className="mobile-link" onClick={() => setMenuOpen(false)}>My Bookings</NavLink>}
          {user && <NavLink to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>Profile</NavLink>}
          {isAdmin && <NavLink to="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
          {user ? (
            <button className="mobile-link mobile-logout" onClick={handleSignOut}>Sign Out</button>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
