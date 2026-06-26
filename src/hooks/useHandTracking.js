import { useEffect, useRef, useState, useCallback } from 'react';

// Load MediaPipe via CDN script tag (avoids npm/wasm issues)
let landmarkerPromise = null;

function loadMediaPipe() {
  if (landmarkerPromise) return landmarkerPromise;
  landmarkerPromise = new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.HandLandmarker) { resolve(window.HandLandmarker); return; }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.js';
    script.crossOrigin = 'anonymous';
    script.onload = async () => {
      try {
        const { HandLandmarker, FilesetResolver } = window.mediaPipeVision || window;
        // tasks-vision bundle exposes via different name
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        const hl = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',           // CPU is safer cross-browser
          },
          numHands: 1,
          runningMode: 'VIDEO',
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        resolve(hl);
      } catch (e) { reject(e); }
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return landmarkerPromise;
}

export function useHandTracking(videoRef, canvasRef, isActive) {
  const landmarkerRef = useRef(null);
  const rafRef        = useRef(null);
  const lastTimeRef   = useRef(-1);

  const [handData, setHandData] = useState({ landmarks: null, cursor: null, pinching: false });
  const [ready,    setReady]    = useState(false);
  const [error,    setError]    = useState(null);

  // ── Init: use @mediapipe/tasks-vision npm package directly ─
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const { HandLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        const hl = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',
          },
          numHands: 1,
          runningMode: 'VIDEO',
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence:  0.5,
          minTrackingConfidence:      0.5,
        });
        if (!cancelled) {
          landmarkerRef.current = hl;
          setReady(true);
        }
      } catch (e) {
        if (!cancelled) setError('MediaPipe load failed: ' + e.message);
        console.error('MediaPipe init error:', e);
      }
    }
    init();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      try { landmarkerRef.current?.close(); } catch {}
    };
  }, []);

  // ── Detection loop ────────────────────────────────────────
  useEffect(() => {
    if (!ready || !isActive) {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    function detect() {
      const video  = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas) { rafRef.current = requestAnimationFrame(detect); return; }
      if (video.readyState < 2 || video.paused) { rafRef.current = requestAnimationFrame(detect); return; }

      const now = performance.now();
      if (now === lastTimeRef.current) { rafRef.current = requestAnimationFrame(detect); return; }
      lastTimeRef.current = now;

      try {
        const results = landmarkerRef.current.detectForVideo(video, now);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.landmarks?.length > 0) {
          const lm = results.landmarks[0];
          drawSkeleton(ctx, lm, canvas.width, canvas.height);
          const cursor   = getCursor(lm, canvas.width, canvas.height);
          const pinching = detectPinch(lm);
          setHandData({ landmarks: lm, cursor, pinching });
        } else {
          setHandData(prev => prev.landmarks ? { landmarks: null, cursor: null, pinching: false } : prev);
        }
      } catch (e) {
        // Swallow per-frame errors silently
      }
      rafRef.current = requestAnimationFrame(detect);
    }

    rafRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(rafRef.current);
  }, [ready, isActive]);

  return { handData, ready, error };
}

// ── Helpers ───────────────────────────────────────────────

function getCursor(lm, w, h) {
  // Mirror X because video is mirrored (scaleX(-1))
  return { x: (1 - lm[9].x) * w, y: lm[9].y * h };
}

function detectPinch(lm) {
  const thumb = lm[4];
  const index = lm[8];
  const dist  = Math.hypot(thumb.x - index.x, thumb.y - index.y);
  return dist < 0.06;
}

function drawSkeleton(ctx, lm, w, h) {
  const CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],[0,17],
  ];

  // Mirror X to match mirrored video
  const px = (lm, i) => (1 - lm[i].x) * w;
  const py = (lm, i) => lm[i].y * h;

  ctx.strokeStyle = 'rgba(0,255,200,0.9)';
  ctx.lineWidth   = 2;
  CONNECTIONS.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(px(lm, a), py(lm, a));
    ctx.lineTo(px(lm, b), py(lm, b));
    ctx.stroke();
  });

  lm.forEach((_, i) => {
    ctx.beginPath();
    ctx.arc(px(lm, i), py(lm, i), i === 4 || i === 8 ? 7 : 4, 0, Math.PI * 2);
    ctx.fillStyle = i === 4 || i === 8 ? '#ffff00' : '#00FFC8';
    ctx.fill();
  });
}
