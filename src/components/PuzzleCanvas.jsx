import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

const GRID_COLOR_NORMAL  = 'rgba(0,255,200,0.6)';
const GRID_COLOR_HELD    = 'rgba(255,50,50,0.9)';
const GRID_COLOR_CORRECT = 'rgba(50,255,50,0.5)';

const PuzzleCanvas = forwardRef(function PuzzleCanvas(
  { pieces, image, heldIndex, cursor, pinching, gridSize = 3, width = 600, height = 600 },
  ref
) {
  const canvasRef = useRef();

  useImperativeHandle(ref, () => canvasRef.current);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || pieces.length === 0) return;
    const ctx   = canvas.getContext('2d');
    const cellW = width  / gridSize;
    const cellH = height / gridSize;
    const srcW  = image.naturalWidth  / gridSize;
    const srcH  = image.naturalHeight / gridSize;

    ctx.clearRect(0, 0, width, height);

    // Draw each puzzle tile
    pieces.forEach((piece) => {
      const destCol = piece.currentIndex % gridSize;
      const destRow = Math.floor(piece.currentIndex / gridSize);
      const srcCol  = piece.id % gridSize;
      const srcRow  = Math.floor(piece.id / gridSize);

      const dx = destCol * cellW;
      const dy = destRow * cellH;

      ctx.drawImage(
        image,
        srcCol * srcW, srcRow * srcH, srcW, srcH,  // source
        dx, dy, cellW, cellH                         // destination
      );

      // Border colour
      const isHeld    = piece.currentIndex === heldIndex;
      const isCorrect = piece.id === piece.currentIndex;
      ctx.strokeStyle = isHeld ? GRID_COLOR_HELD : isCorrect ? GRID_COLOR_CORRECT : GRID_COLOR_NORMAL;
      ctx.lineWidth   = isHeld ? 3 : 1.5;
      ctx.strokeRect(dx + 1, dy + 1, cellW - 2, cellH - 2);
    });

    // Cursor dot (white circle, turns red when pinching)
    if (cursor) {
      ctx.beginPath();
      ctx.arc(cursor.x, cursor.y, pinching ? 14 : 10, 0, Math.PI * 2);
      ctx.fillStyle   = pinching ? 'rgba(255,80,80,0.85)' : 'rgba(255,255,255,0.8)';
      ctx.shadowColor = pinching ? '#ff5050' : '#00FFC8';
      ctx.shadowBlur  = 12;
      ctx.fill();
      ctx.shadowBlur  = 0;

      // Crosshair
      ctx.strokeStyle = 'white';
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(cursor.x - 14, cursor.y);
      ctx.lineTo(cursor.x + 14, cursor.y);
      ctx.moveTo(cursor.x, cursor.y - 14);
      ctx.lineTo(cursor.x, cursor.y + 14);
      ctx.stroke();
    }
  }, [pieces, image, heldIndex, cursor, pinching, gridSize, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-lg"
      style={{ imageRendering: 'pixelated' }}
    />
  );
});

export default PuzzleCanvas;
