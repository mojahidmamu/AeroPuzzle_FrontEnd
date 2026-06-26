import { useEffect, useRef, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { useHandTracking } from '../hooks/useHandTracking';
import { usePuzzle } from '../hooks/usePuzzle';
import PuzzleCanvas from '../components/PuzzleCanvas';
import { useAuth } from '../context/AuthContext';

const CANVAS_SIZE = 540;
const GRID        = 3;

// ── CORS-safe images via proxy services ───────────────────
const SAMPLE_IMAGES = [
  {
    label: 'Landscape 🏔️',
    url: 'https://picsum.photos/seed/mountain/600/600',
  },
  {
    label: 'City 🌆',
    url: 'https://picsum.photos/seed/city99/600/600',
  },
  {
    label: 'Nature 🌿',
    url: 'https://picsum.photos/seed/forest7/600/600',
  },
  {
    label: 'Ocean 🌊',
    url: 'https://picsum.photos/seed/ocean42/600/600',
  },
];

export default function Play() {
  const { user } = useAuth();

  const videoRef   = useRef();
  const overlayRef = useRef();
  const streamRef  = useRef();

  const [camOn,      setCamOn]      = useState(false);
  const [camError,   setCamError]   = useState('');
  const [elapsed,    setElapsed]    = useState(0);
  const [timerOn,    setTimerOn]    = useState(false);
  const [scoreMsg,   setScoreMsg]   = useState('');
  const [playerName, setPlayerName] = useState(user?.username || '');
  const [difficulty, setDifficulty] = useState('medium');
  const [imgLoading, setImgLoading] = useState(false);

  const { handData, ready, error: mpError } = useHandTracking(videoRef, overlayRef, camOn);
  const {
    pieces, image, heldIndex, moves, completed, started,
    loadImage, handleGesture, reset,
  } = usePuzzle(GRID);

  // ── Timer ─────────────────────────────────────────────────
  useEffect(() => {
    if (!timerOn) return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [timerOn]);

  useEffect(() => { if (started && !completed) setTimerOn(true); }, [started, completed]);
  useEffect(() => { if (completed) setTimerOn(false); }, [completed]);

  // ── Gesture → puzzle ──────────────────────────────────────
  useEffect(() => {
    if (!handData.cursor || !started || completed) return;
    handleGesture(handData.cursor, handData.pinching, CANVAS_SIZE, CANVAS_SIZE, GRID);
  }, [handData, started, completed, handleGesture]);

  // ── Confetti + score ──────────────────────────────────────
  useEffect(() => {
    if (!completed) return;
    confetti({ particleCount: 200, spread: 90, origin: { y: 0.55 } });
    const token = user
      ? JSON.parse(localStorage.getItem('aeropuzzle_user') || '{}')?.token
      : null;
    axios
      .post(
        '/api/scores',
        { playerName: playerName || 'Guest', timeTaken: elapsed, moves, difficulty, gridSize: GRID },
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      )
      .then(() => setScoreMsg('✅ Score saved!'))
      .catch(() => setScoreMsg('⚠️ Score not saved'));
  }, [completed]); // eslint-disable-line

  // ── Camera helpers ────────────────────────────────────────
  const startCam = useCallback(async () => {
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      streamRef.current          = stream;
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => videoRef.current.play();
      setCamOn(true);
    } catch (e) {
      setCamError('Camera চালু হয়নি। Browser এ permission দাও।');
      console.error(e);
    }
  }, []);

  const stopCam = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamOn(false);
  }, []);

  // ── Image loader with crossOrigin fix ─────────────────────
  const pickImage = useCallback((url) => {
    setImgLoading(true);
    setScoreMsg('');
    setElapsed(0);
    // loadImage in usePuzzle creates an Image element – we pass a proxy URL
    loadImage(url);
    setImgLoading(false);
  }, [loadImage]);

  const handleFileUpload = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    pickImage(url);
  }, [pickImage]);

  const fmt = s =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="min-h-screen pt-16 pb-8" style={{ background: '#050a10', color: 'white' }}>

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-6 py-2 max-w-6xl mx-auto">
        <span className="text-xl font-black" style={{ fontFamily: 'monospace', color: '#00FFC8' }}>
          AeroPuzzle
        </span>
        <div className="flex items-center gap-5 text-sm font-mono">
          <span style={{ color: '#00FFC8' }}>⏱ {fmt(elapsed)}</span>
          <span style={{ color: 'rgba(255,255,255,0.5)' }}>MOVES: {moves}</span>
          {camOn && !ready && <span style={{ color: '#ffaa00' }}>⏳ MediaPipe loading…</span>}
          {camOn && ready  && <span style={{ color: '#00FFC8' }}>● TRACKING</span>}
          {handData.pinching && <span style={{ color: '#ff5050', fontWeight: 'bold' }}>✊ GRAB</span>}
        </div>
      </div>

      {/* ── Main ── */}
      <div className="flex flex-col lg:flex-row gap-6 px-4 max-w-6xl mx-auto mt-2">

        {/* ── Game area ── */}
        <div className="flex-1 flex flex-col items-center gap-3">

          {/* Hidden video (MediaPipe reads from here) */}
          <video
            ref={videoRef}
            playsInline muted
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />

          {/* Puzzle + overlay stacked */}
          <div className="relative rounded-xl overflow-hidden"
            style={{ width: CANVAS_SIZE, height: CANVAS_SIZE,
              boxShadow: '0 0 40px rgba(0,255,200,0.12)', border: '1px solid rgba(0,255,200,0.2)' }}>

            {image ? (
              <PuzzleCanvas
                pieces={pieces} image={image} heldIndex={heldIndex}
                cursor={handData.cursor} pinching={handData.pinching}
                gridSize={GRID} width={CANVAS_SIZE} height={CANVAS_SIZE}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3"
                style={{ background: 'rgba(0,255,200,0.03)' }}>
                <span className="text-5xl">🧩</span>
                <p style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {imgLoading ? 'Image লোড হচ্ছে…' : 'ডান দিক থেকে image বেছে নাও'}
                </p>
              </div>
            )}

            {/* Hand skeleton overlay — same size, on top, mirrored */}
            <canvas
              ref={overlayRef}
              width={CANVAS_SIZE} height={CANVAS_SIZE}
              className="absolute inset-0 pointer-events-none"
              style={{ top: 0, left: 0 }}
            />

            {/* Win overlay */}
            {completed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center"
                style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
                <p className="text-5xl font-black mb-3" style={{ color: '#00FFC8' }}>🎉 সম্পন্ন!</p>
                <p className="text-lg mb-1">সময়: <strong>{fmt(elapsed)}</strong></p>
                <p className="text-lg mb-4">Moves: <strong>{moves}</strong></p>
                {scoreMsg && <p className="text-sm mb-3" style={{ color: '#00FFC8' }}>{scoreMsg}</p>}
                <button
                  onClick={() => { reset(); setElapsed(0); setScoreMsg(''); }}
                  className="px-8 py-2.5 rounded-lg font-bold text-lg"
                  style={{ background: '#00FFC8', color: '#000' }}>
                  আবার খেলো 🔄
                </button>
              </div>
            )}
          </div>

          {/* Hint bar */}
          <p className="text-xs text-center px-4 py-2 rounded-lg w-full max-w-md"
            style={{ background: 'rgba(0,255,200,0.06)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(0,255,200,0.1)' }}>
            💡 Pinch করে tile grab করো → সরাও → ছেড়ে দিলে swap হবে
          </p>
        </div>

        {/* ── Control panel ── */}
        <div className="w-full lg:w-72 flex flex-col gap-4">

          {/* Camera panel */}
          <Panel title="📷 Camera">
            {!camOn ? (
              <div className="flex flex-col gap-2">
                <button onClick={startCam}
                  className="w-full py-2.5 rounded-lg font-bold text-base transition-all hover:opacity-90"
                  style={{ background: '#00FFC8', color: '#000' }}>
                  Camera চালু করো
                </button>
                {camError && (
                  <p className="text-xs p-2 rounded"
                    style={{ background: 'rgba(255,80,80,0.1)', color: '#ff8080', border: '1px solid rgba(255,80,80,0.2)' }}>
                    ⚠️ {camError}
                  </p>
                )}
                {mpError && (
                  <p className="text-xs p-2 rounded"
                    style={{ background: 'rgba(255,80,80,0.1)', color: '#ff8080', border: '1px solid rgba(255,80,80,0.2)' }}>
                    ⚠️ {mpError}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full animate-pulse"
                    style={{ background: ready ? '#00FFC8' : '#ffaa00' }} />
                  <span className="text-sm" style={{ color: ready ? '#00FFC8' : '#ffaa00' }}>
                    {ready ? 'Tracking চালু' : 'MediaPipe লোড হচ্ছে…'}
                  </span>
                </div>
                <button onClick={stopCam}
                  className="w-full py-1.5 rounded text-sm"
                  style={{ border: '1px solid rgba(255,80,80,0.4)', color: '#ff8080' }}>
                  Camera বন্ধ করো
                </button>
              </div>
            )}
          </Panel>

          {/* Image picker */}
          <Panel title="🖼️ Image বেছে নাও">
            <div className="flex flex-col gap-2">
              {SAMPLE_IMAGES.map(s => (
                <button key={s.label}
                  onClick={() => pickImage(s.url)}
                  className="w-full py-2 px-3 rounded text-sm text-left font-medium transition-all hover:opacity-80"
                  style={{ background: 'rgba(0,255,200,0.08)', border: '1px solid rgba(0,255,200,0.2)', color: 'white' }}>
                  {s.label}
                </button>
              ))}

              <label
                className="w-full py-2 rounded text-sm text-center cursor-pointer font-medium transition-all hover:opacity-80"
                style={{ border: '1px dashed rgba(0,255,200,0.5)', color: '#00FFC8' }}>
                📁 নিজের ছবি আপলোড
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </Panel>

          {/* Difficulty */}
          <Panel title="⚙️ Difficulty">
            <div className="flex gap-2">
              {[
                { key: 'easy',   label: 'সহজ' },
                { key: 'medium', label: 'মাঝারি' },
                { key: 'hard',   label: 'কঠিন' },
              ].map(({ key, label }) => (
                <button key={key} onClick={() => setDifficulty(key)}
                  className="flex-1 py-1.5 rounded text-xs font-semibold transition-all"
                  style={{
                    background: difficulty === key ? '#00FFC8' : 'rgba(0,255,200,0.06)',
                    color:      difficulty === key ? '#000' : 'rgba(255,255,255,0.6)',
                    border:     `1px solid ${difficulty === key ? '#00FFC8' : 'rgba(0,255,200,0.2)'}`,
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </Panel>

          {/* Player name */}
          <Panel title="👤 তোমার নাম">
            <input
              type="text" placeholder="নাম লেখো (score এ দেখাবে)"
              value={playerName} onChange={e => setPlayerName(e.target.value)}
              className="w-full px-3 py-2 rounded text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(0,255,200,0.25)', color: 'white' }}
            />
          </Panel>

          {/* Gesture guide */}
          <Panel title="✋ Gesture গাইড">
            <div className="flex flex-col gap-2 text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>
              <div className="flex items-center gap-2">
                <span className="text-lg">🖐️</span>
                <span>হাত খোলা = cursor নড়ানো</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">🤏</span>
                <span>Pinch = tile grab করা</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">↔️</span>
                <span>সরানোর পর ছাড়ো = swap</span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="rounded-xl p-4"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,255,200,0.12)' }}>
      <p className="text-xs font-semibold mb-3 uppercase tracking-widest"
        style={{ color: 'rgba(0,255,200,0.6)' }}>{title}</p>
      {children}
    </div>
  );
}
