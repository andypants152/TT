export function render(ctx, canvas, state) {
  ctx.save();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#0a0d1f");
  gradient.addColorStop(1, "#11162f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const baseSize = Math.min(canvas.width, canvas.height);
  const titleSize = Math.max(48, baseSize * 0.18);
  const subtitleSize = Math.max(18, titleSize * 0.25);

  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = Math.max(4, titleSize * 0.05);

  ctx.font = `700 ${titleSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText("TT", canvas.width / 2, canvas.height / 2 - subtitleSize * 0.8);

  ctx.font = `600 ${subtitleSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fillText("Tilted Tetris", canvas.width / 2, canvas.height / 2 + subtitleSize * 0.6);

  ctx.restore();
}
