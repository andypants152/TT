import { BOARD_WIDTH, BOARD_HEIGHT, getBlocksForPiece } from "./pieces.js";

const COLORS = [
  null,
  "#3ad5ff",
  "#ff4e8a",
  "#ffe23a",
  "#6bff6b",
  "#ff9b3a",
  "#b58cff",
  "#ff3a3a",
];

// Simple utility: shade a hex color by a factor (-1 to 1)
function shade(hex, factor) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.max(0, Math.min(255, r + r * factor));
  g = Math.max(0, Math.min(255, g + g * factor));
  b = Math.max(0, Math.min(255, b + b * factor));
  const toHex = (v) => v.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function gridToIso(col, row, originX, originY, tileW, tileH) {
  const x = originX + (col - row) * (tileW / 2);
  const y = originY + (col + row) * (tileH / 2);
  return { x, y };
}

function drawIsoTileTop(ctx, x, y, tileW, tileH) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + tileW / 2, y + tileH / 2);
  ctx.lineTo(x, y + tileH);
  ctx.lineTo(x - tileW / 2, y + tileH / 2);
  ctx.closePath();
}

function drawCube(ctx, x, y, tileW, tileH, color) {
  const height = tileH; // height of the cube “walls”

  const topColor = color;
  const leftColor = shade(color, -0.2);
  const rightColor = shade(color, -0.35);

  drawIsoTileTop(ctx, x, y, tileW, tileH);
  ctx.fillStyle = topColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - tileW / 2, y + tileH / 2);
  ctx.lineTo(x, y + tileH);
  ctx.lineTo(x, y + tileH + height);
  ctx.lineTo(x - tileW / 2, y + tileH / 2 + height);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + tileW / 2, y + tileH / 2);
  ctx.lineTo(x, y + tileH);
  ctx.lineTo(x, y + tileH + height);
  ctx.lineTo(x + tileW / 2, y + tileH / 2 + height);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();

  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1;
  drawIsoTileTop(ctx, x, y, tileW, tileH);
  ctx.stroke();
}

function drawGhostCube(ctx, x, y, tileW, tileH, color) {
  drawIsoTileTop(ctx, x, y, tileW, tileH);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBackground(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#0a0c1f");
  gradient.addColorStop(1, "#0b1230");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawBoardFloor(ctx, originX, originY, tileW, tileH) {
  const c1 = gridToIso(0, 0, originX, originY, tileW, tileH);
  const c2 = gridToIso(BOARD_WIDTH, 0, originX, originY, tileW, tileH);
  const c3 = gridToIso(BOARD_WIDTH, BOARD_HEIGHT, originX, originY, tileW, tileH);
  const c4 = gridToIso(0, BOARD_HEIGHT, originX, originY, tileW, tileH);

  ctx.beginPath();
  ctx.moveTo(c1.x, c1.y);
  ctx.lineTo(c2.x, c2.y);
  ctx.lineTo(c3.x, c3.y);
  ctx.lineTo(c4.x, c4.y);
  ctx.closePath();
  ctx.fillStyle = "rgba(10, 15, 35, 0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawGrid(ctx, originX, originY, tileW, tileH) {
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;

  for (let row = 0; row <= BOARD_HEIGHT; row += 1) {
    const a = gridToIso(0, row, originX, originY, tileW, tileH);
    const b = gridToIso(BOARD_WIDTH, row, originX, originY, tileW, tileH);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  for (let col = 0; col <= BOARD_WIDTH; col += 1) {
    const a = gridToIso(col, 0, originX, originY, tileW, tileH);
    const b = gridToIso(col, BOARD_HEIGHT, originX, originY, tileW, tileH);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
}

function drawLockedBlocks(ctx, state, originX, originY, tileW, tileH) {
  for (let row = 0; row < BOARD_HEIGHT; row += 1) {
    for (let col = 0; col < BOARD_WIDTH; col += 1) {
      const cell = state.board[row][col];
      if (!cell) continue;
      const { x, y } = gridToIso(col, row, originX, originY, tileW, tileH);
      const color = COLORS[cell % COLORS.length] || "#ffffff";
      drawCube(ctx, x, y, tileW, tileH, color);
    }
  }
}

function drawCurrentPiece(ctx, state, originX, originY, tileW, tileH) {
  if (!state.currentPiece || state.gameOver) return;
  const blocks = getBlocksForPiece(state.currentPiece);
  const color = COLORS[state.currentPiece.id % COLORS.length] || "#ffffff";

  for (const { x: col, y: row } of blocks) {
    const { x, y } = gridToIso(col, row, originX, originY, tileW, tileH);
    drawCube(ctx, x, y, tileW, tileH, color);
  }
}

function drawHud(ctx, canvas, state) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  const base = Math.min(canvas.width, canvas.height);
  const fontSize = Math.max(14, base * 0.022);
  ctx.font = `${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`Score: ${state.score || 0}`, 16, 16);
  ctx.restore();
}

function drawCenterText(ctx, canvas, title, subtitle) {
  const base = Math.min(canvas.width, canvas.height);
  const titleSize = Math.max(44, base * 0.12);
  const subtitleSize = Math.max(16, titleSize * 0.35);

  ctx.save();
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = Math.max(6, titleSize * 0.06);

  ctx.font = `800 ${titleSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(title, canvas.width / 2, canvas.height * 0.45);

  if (subtitle) {
    ctx.font = `600 ${subtitleSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fillText(subtitle, canvas.width / 2, canvas.height * 0.55);
  }

  ctx.restore();
}

function drawGameOverOverlay(ctx, canvas) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawCenterText(ctx, canvas, "Game Over", "Tap or press Enter to restart");
  ctx.restore();
}

export function render(ctx, canvas, state) {
  drawBackground(ctx, canvas);

  const marginX = canvas.width * 0.1;
  const marginY = canvas.height * 0.2;

  const availableWidth = canvas.width - marginX * 2;
  const availableHeight = canvas.height - marginY * 2;

  const maxExtent = BOARD_WIDTH + BOARD_HEIGHT;

  let tileW = (availableWidth * 2) / maxExtent;
  let tileH = tileW * 0.5;

  const boardPixelHeight = (maxExtent * tileH) / 2;

  if (boardPixelHeight > availableHeight) {
    tileH = (availableHeight * 2) / maxExtent;
    tileW = tileH * 2;
  }

  const maxBoardWidth = (maxExtent * tileW) / 2;
  const boardPixelHeight2 = (maxExtent * tileH) / 2;

  const originX = canvas.width / 2;
  const originY = (canvas.height - boardPixelHeight2) / 2;

  drawBoardFloor(ctx, originX, originY, tileW, tileH);
  drawGrid(ctx, originX, originY, tileW, tileH);

  if (state.ghostPiece && !state.gameOver) {
    const blocks = getBlocksForPiece(state.ghostPiece);
    blocks.forEach(({ x: col, y: row }) => {
      if (row < 0 || row >= BOARD_HEIGHT) return;
      if (col < 0 || col >= BOARD_WIDTH) return;
      const iso = gridToIso(col, row, originX, originY, tileW, tileH);
      drawGhostCube(ctx, iso.x, iso.y, tileW, tileH);
    });
  }

  drawLockedBlocks(ctx, state, originX, originY, tileW, tileH);
  drawCurrentPiece(ctx, state, originX, originY, tileW, tileH);

  if (!state.started) {
    drawCenterText(ctx, canvas, "TT", "Tap or press Enter to start");
  }

  if (state.gameOver) {
    drawGameOverOverlay(ctx, canvas);
  }

  drawHud(ctx, canvas, state);
}
