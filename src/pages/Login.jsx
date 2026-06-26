import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      navigate('/play');
    } catch (err) {
      setError(err.response?.data?.message || 'Login ব্যর্থ হয়েছে');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: '#050a10' }}>
      <div className="w-full max-w-sm p-8 rounded-2xl"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0,255,200,0.2)' }}>
        <h2 className="text-2xl font-black mb-1 text-white">স্বাগতম 👋</h2>
        <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>তোমার account এ লগইন করো</p>

        {error && <p className="text-sm mb-4 px-3 py-2 rounded" style={{ background: 'rgba(255,80,80,0.1)', color: '#ff8080', border: '1px solid rgba(255,80,80,0.25)' }}>{error}</p>}

        <form onSubmit={handle} className="flex flex-col gap-4">
          <Input label="Email" type="email" value={form.email}
            onChange={(v) => setForm({ ...form, email: v })} placeholder="তোমার email" />
          <Input label="Password" type="password" value={form.password}
            onChange={(v) => setForm({ ...form, password: v })} placeholder="••••••••" />
          <button type="submit" disabled={loading}
            className="w-full py-2.5 rounded-lg font-bold mt-2 transition-all"
            style={{ background: '#00FFC8', color: '#000', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'লগইন হচ্ছে…' : 'লগইন করো'}
          </button>
        </form>

        <p className="text-center text-sm mt-4" style={{ color: 'rgba(255,255,255,0.5)' }}>
          Account নেই?{' '}
          <Link to="/register" style={{ color: '#00FFC8' }}>Register করো</Link>
        </p>
      </div>
    </div>
  );
}

function Input({ label, type, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1 block" style={{ color: 'rgba(0,255,200,0.7)' }}>{label}</label>
      <input type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} required
        className="w-full px-3 py-2 rounded-lg text-sm outline-none w-full"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(0,255,200,0.25)', color: 'white' }} />
    </div>
  );
}
