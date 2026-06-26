import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar      from './components/Navbar';
import Home        from './pages/Home';
import Play        from './pages/Play';
import Leaderboard from './pages/Leaderboard';
import Login       from './pages/Login';
import Register    from './pages/Register';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ background: '#050a10', minHeight: '100vh' }}>
          <Navbar />
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/play"        element={<Play />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/login"       element={<Login />} />
            <Route path="/register"    element={<Register />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
