import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4"
      style={{ background: 'radial-gradient(ellipse at center, #050f1a 0%, #000 100%)' }}>

      {/* Glow title */}
      <div className="mb-6">
        <h1 className="text-7xl font-black tracking-tighter mb-2"
          style={{ fontFamily: 'monospace', color: 'white', textShadow: '0 0 40px rgba(0,255,200,0.4)' }}>
          Aero<span style={{ color: '#00FFC8' }}>Puzzle</span>
        </h1>
        <p className="text-lg" style={{ color: 'rgba(255,255,255,0.5)' }}>
          হাত নেড়ে puzzle সমাধান করো — কোনো mouse বা touch ছাড়াই
        </p>
      </div>

      {/* Feature pills */}
      <div className="flex flex-wrap gap-3 justify-center mb-10">
        {['✋ Gesture Control', '👁️ Real-time CV', '🏆 Leaderboard', '🎵 Sound Effects'].map((f) => (
          <span key={f} className="px-4 py-1.5 rounded-full text-sm font-medium"
            style={{ background: 'rgba(0,255,200,0.08)', color: '#00FFC8', border: '1px solid rgba(0,255,200,0.25)' }}>
            {f}
          </span>
        ))}
      </div>

      {/* CTA */}
      <div className="flex gap-4 flex-wrap justify-center mb-16">
        <Link to="/play"
          className="px-8 py-3 rounded-lg text-lg font-bold transition-all hover:scale-105"
          style={{ background: '#00FFC8', color: '#000', boxShadow: '0 0 30px rgba(0,255,200,0.4)' }}>
          🎮 এখনই খেলো
        </Link>
        <Link to="/leaderboard"
          className="px-8 py-3 rounded-lg text-lg font-medium transition-all hover:scale-105"
          style={{ border: '1px solid rgba(0,255,200,0.4)', color: '#00FFC8' }}>
          🏆 Leaderboard
        </Link>
      </div>

      {/* How to play */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl w-full">
        {[
          { step: '01', title: 'ক্যামেরা চালু করো',  desc: 'Browser থেকে webcam permission দাও' },
          { step: '02', title: 'হাত তুলো',           desc: 'তোমার হাত camera র সামনে রাখো' },
          { step: '03', title: 'Pinch করে swap করো', desc: 'বুড়ো আঙুল ও তর্জনী মেলালে piece grab হবে' },
        ].map((item) => (
          <div key={item.step} className="p-5 rounded-xl text-left"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,255,200,0.12)' }}>
            <div className="text-3xl font-black mb-2" style={{ color: 'rgba(0,255,200,0.3)', fontFamily: 'monospace' }}>
              {item.step}
            </div>
            <h3 className="font-bold text-white mb-1">{item.title}</h3>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
