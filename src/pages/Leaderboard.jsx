import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Leaderboard() {
  const [scores,     setScores]     = useState([]);
  const [difficulty, setDifficulty] = useState('');
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/scores${difficulty ? `?difficulty=${difficulty}` : ''}`)
      .then((r) => setScores(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [difficulty]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="min-h-screen pt-20 px-4 max-w-3xl mx-auto" style={{ color: 'white' }}>
      <h1 className="text-4xl font-black mb-1" style={{ fontFamily: 'monospace', color: '#00FFC8' }}>
        🏆 Leaderboard
      </h1>
      <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>সেরা সময়ের খেলোয়াড়রা</p>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {['', 'easy', 'medium', 'hard'].map((d) => (
          <button key={d} onClick={() => setDifficulty(d)}
            className="px-4 py-1.5 rounded-full text-sm capitalize"
            style={{
              background: difficulty === d ? '#00FFC8' : 'rgba(0,255,200,0.08)',
              color:      difficulty === d ? '#000' : 'rgba(255,255,255,0.6)',
              border:     `1px solid ${difficulty === d ? '#00FFC8' : 'rgba(0,255,200,0.2)'}`,
            }}>
            {d === '' ? 'সব' : d === 'easy' ? 'সহজ' : d === 'medium' ? 'মাঝারি' : 'কঠিন'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,255,200,0.15)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'rgba(0,255,200,0.08)' }}>
              {['#', 'খেলোয়াড়', 'সময়', 'Moves', 'Difficulty', 'তারিখ'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-widest"
                  style={{ color: 'rgba(0,255,200,0.7)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10" style={{ color: 'rgba(255,255,255,0.4)' }}>লোড হচ্ছে…</td></tr>
            ) : scores.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10" style={{ color: 'rgba(255,255,255,0.4)' }}>কোনো score নেই। প্রথম হও! 🎮</td></tr>
            ) : scores.map((s, i) => (
              <tr key={s._id}
                style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <td className="px-4 py-3 font-mono font-bold"
                  style={{ color: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'rgba(255,255,255,0.5)' }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                </td>
                <td className="px-4 py-3 font-medium">{s.playerName}</td>
                <td className="px-4 py-3 font-mono" style={{ color: '#00FFC8' }}>{fmt(s.timeTaken)}</td>
                <td className="px-4 py-3" style={{ color: 'rgba(255,255,255,0.7)' }}>{s.moves}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded text-xs capitalize"
                    style={{ background: 'rgba(0,255,200,0.1)', color: '#00FFC8', border: '1px solid rgba(0,255,200,0.25)' }}>
                    {s.difficulty === 'easy' ? 'সহজ' : s.difficulty === 'medium' ? 'মাঝারি' : 'কঠিন'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {new Date(s.createdAt).toLocaleDateString('bn-BD')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
