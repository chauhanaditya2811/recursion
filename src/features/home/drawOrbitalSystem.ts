/** Each satellite receives a smaller copy of its parent's two-body orbit. */
export function drawOrbitalSystem(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  depth: number,
  seconds: number,
  texture: HTMLCanvasElement | null,
) {
  const fullTurn = Math.PI * 2;
  context.clearRect(0, 0, width, height);

  function drawBody(x: number, y: number, radius: number, level: number, offset: number) {
    if (level < depth) {
      const orbitX = radius * 0.69;
      const orbitY = radius * 0.50;
      const tilt = -0.54 + level * 0.9;
      const phase = seconds * (0.20 + level * 0.11) + offset;
      const tx = orbitX * Math.cos(phase);
      const ty = orbitY * Math.sin(phase);
      const dx = tx * Math.cos(tilt) - ty * Math.sin(tilt);
      const dy = tx * Math.sin(tilt) + ty * Math.cos(tilt);

      context.strokeStyle = level === 0 ? '#bca4ef' : '#897aa6';
      context.lineWidth = level === 0 ? 1.25 : 0.8;
      context.beginPath();
      context.ellipse(x, y, orbitX, orbitY, tilt, 0, fullTurn);
      context.stroke();

      const childRadius = radius * 0.37;
      drawBody(x + dx, y + dy, childRadius, level + 1, offset + 1.1);
      drawBody(x - dx, y - dy, childRadius, level + 1, offset - 0.7);
    }

    const diameter = radius * 0.60;
    if (texture && diameter >= 4) {
      context.drawImage(texture, x - diameter / 2, y - diameter / 2, diameter, diameter);
    } else {
      context.beginPath();
      context.arc(x, y, diameter / 2, 0, fullTurn);
      context.fillStyle = '#d4c6f2';
      context.fill();
    }
  }

  drawBody(width / 2, height / 2, Math.min(width * 0.48, height * 0.57), 0, 0.38);
}
