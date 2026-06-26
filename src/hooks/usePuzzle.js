import { useState, useCallback, useRef } from 'react';

export function usePuzzle(gridSize = 3) {
  const N = gridSize * gridSize;

  const makePieces = useCallback((img) => {
    const pieces = [];
    for (let i = 0; i < N; i++) {
      pieces.push({ id: i, currentIndex: i });
    }
    // Shuffle Fisher-Yates
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i].currentIndex, pieces[j].currentIndex] = [pieces[j].currentIndex, pieces[i].currentIndex];
    }
    return pieces;
  }, [N]);

  const [pieces,      setPieces]      = useState([]);
  const [image,       setImage]       = useState(null);
  const [heldIndex,   setHeldIndex]   = useState(null); // grid cell being held
  const [moves,       setMoves]       = useState(0);
  const [completed,   setCompleted]   = useState(false);
  const [started,     setStarted]     = useState(false);
  const pinchStartRef = useRef(false);

  const loadImage = useCallback((src) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';   // ← fixes CORS taint on canvas
    img.onload = () => {
      setImage(img);
      setPieces(makePieces(img));
      setMoves(0);
      setCompleted(false);
      setStarted(true);
    };
    img.onerror = () => {
      // Retry without crossOrigin (for blob URLs from file upload)
      const img2 = new Image();
      img2.onload = () => {
        setImage(img2);
        setPieces(makePieces(img2));
        setMoves(0);
        setCompleted(false);
        setStarted(true);
      };
      img2.src = src;
    };
    img.src = src;
  }, [makePieces]);

  const checkCompleted = useCallback((ps) => {
    return ps.every((p) => p.id === p.currentIndex);
  }, []);

  // Called each frame with cursor + pinch state
  const handleGesture = useCallback((cursor, pinching, canvasW, canvasH, gridSize) => {
    if (!cursor || !started || completed) return;

    const cellW = canvasW / gridSize;
    const cellH = canvasH / gridSize;
    const col   = Math.floor(cursor.x / cellW);
    const row   = Math.floor(cursor.y / cellH);
    const cellIndex = row * gridSize + col;

    if (pinching && !pinchStartRef.current) {
      // Pinch START — pick up piece
      pinchStartRef.current = true;
      setHeldIndex(cellIndex);
    } else if (!pinching && pinchStartRef.current) {
      // Pinch END — drop & swap
      pinchStartRef.current = false;
      if (heldIndex !== null && heldIndex !== cellIndex) {
        setPieces((prev) => {
          const next = prev.map((p) => ({ ...p }));
          // Find pieces at those grid positions
          const a = next.findIndex((p) => p.currentIndex === heldIndex);
          const b = next.findIndex((p) => p.currentIndex === cellIndex);
          if (a !== -1 && b !== -1) {
            [next[a].currentIndex, next[b].currentIndex] =
              [next[b].currentIndex, next[a].currentIndex];
          }
          if (checkCompleted(next)) setCompleted(true);
          return next;
        });
        setMoves((m) => m + 1);
      }
      setHeldIndex(null);
    }
  }, [started, completed, heldIndex, checkCompleted]);

  const reset = useCallback((src) => {
    if (src) loadImage(src);
    else {
      setPieces((p) => {
        const shuffled = [...p];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i].currentIndex, shuffled[j].currentIndex] =
            [shuffled[j].currentIndex, shuffled[i].currentIndex];
        }
        return shuffled;
      });
      setMoves(0);
      setCompleted(false);
    }
  }, [loadImage]);

  return { pieces, image, heldIndex, moves, completed, started, loadImage, handleGesture, reset };
}
