import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
      style={{ background: 'rgba(5,10,20,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(0,255,200,0.15)' }}>

      <Link to="/" className="flex items-center gap-2">
        <span className="text-2xl font-black tracking-tight" style={{ color: '#00FFC8', fontFamily: 'monospace' }}>
          Aero<span style={{ color: 'white' }}>Puzzle</span>
        </span>
        <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(0,255,200,0.15)', color: '#00FFC8', border: '1px solid rgba(0,255,200,0.3)' }}>
          BETA
        </span>
      </Link>

      <div className="flex items-center gap-4">
        <Link to="/play"        className="nav-link">খেলো</Link>
        <Link to="/leaderboard" className="nav-link">Leaderboard</Link>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm" style={{ color: '#00FFC8' }}>👋 {user.username}</span>
            <button onClick={handleLogout}
              className="px-3 py-1 rounded text-sm font-medium transition-all"
              style={{ border: '1px solid rgba(255,80,80,0.5)', color: '#ff5050' }}>
              Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link to="/login"
              className="px-4 py-1.5 rounded text-sm font-medium transition-all"
              style={{ border: '1px solid rgba(0,255,200,0.4)', color: '#00FFC8' }}>
              Login
            </Link>
            <Link to="/register"
              className="px-4 py-1.5 rounded text-sm font-semibold transition-all"
              style={{ background: '#00FFC8', color: '#000' }}>
              Register
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .nav-link { color: rgba(255,255,255,0.7); font-size: 0.875rem; transition: color 0.2s; }
        .nav-link:hover { color: #00FFC8; }
      `}</style>
    </nav>
  );
}
