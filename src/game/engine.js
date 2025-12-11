import { attachInput } from "./input.js";
import { render } from "./render.js";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  clonePiece,
  createEmptyBoard,
  createRandomPiece,
  getBlocksForPiece,
} from "./pieces.js";

const START_GRAVITY = 700;
const MIN_GRAVITY = 150;

const createState = () => ({
  board: createEmptyBoard(),
  currentPiece: createRandomPiece(),
  nextPiece: createRandomPiece(),
  score: 0,
  linesCleared: 0,
  level: 1,
  gameOver: false,
  started: false,
  dropTimer: 0,
  gravityInterval: START_GRAVITY,
  ghostPiece: null,
});

const resetState = (state) => {
  const fresh = createState();
  Object.assign(state, fresh);
  state.ghostPiece = null;
};

const checkCollision = (state, piece) => {
  const blocks = getBlocksForPiece(piece);

  for (const { x, y } of blocks) {
    if (x < 0 || x >= BOARD_WIDTH || y < 0 || y >= BOARD_HEIGHT) {
      return true;
    }

    if (state.board[y][x] !== 0) {
      return true;
    }
  }

  return false;
};

function computeGhostPiece(state) {
  if (!state.currentPiece) return null;

  const ghost = { ...state.currentPiece };

  while (true) {
    const next = { ...ghost, y: ghost.y + 1 };
    if (checkCollision(state, next)) break;
    ghost.y += 1;
  }

  return ghost;
}

const tryMove = (state, dx, dy) => {
  if (state.gameOver || !state.started) return false;

  const moved = clonePiece(state.currentPiece);
  moved.x += dx;
  moved.y += dy;

  if (!checkCollision(state, moved)) {
    state.currentPiece = moved;
    return true;
  }

  return false;
};

const tryRotate = (state) => {
  if (state.gameOver || !state.started) return false;

  const rotated = clonePiece(state.currentPiece);
  rotated.rotationIndex = (rotated.rotationIndex + 1) % rotated.rotationCount;

  if (!checkCollision(state, rotated)) {
    state.currentPiece = rotated;
    return true;
  }

  return false;
};

const lockPiece = (state) => {
  const blocks = getBlocksForPiece(state.currentPiece);

  for (const { x, y } of blocks) {
    if (y < 0 || y >= BOARD_HEIGHT || x < 0 || x >= BOARD_WIDTH) {
      state.gameOver = true;
      return;
    }

    state.board[y][x] = state.currentPiece.id;
  }
};

const clearLines = (state) => {
  let cleared = 0;

  for (let row = BOARD_HEIGHT - 1; row >= 0; row -= 1) {
    if (state.board[row].every((cell) => cell !== 0)) {
      state.board.splice(row, 1);
      state.board.unshift(new Array(BOARD_WIDTH).fill(0));
      cleared += 1;
      row += 1; // re-check the same row index after shifting
    }
  }

  if (cleared > 0) {
    state.linesCleared += cleared;
    state.score += 100 * cleared * state.level;
    state.level = 1 + Math.floor(state.linesCleared / 10);
    state.gravityInterval = Math.max(
      MIN_GRAVITY,
      START_GRAVITY - state.linesCleared * 15,
    );
  }
};

const spawnNewPiece = (state) => {
  state.currentPiece = state.nextPiece;
  state.nextPiece = createRandomPiece();

  if (checkCollision(state, state.currentPiece)) {
    state.gameOver = true;
  }
};

const handleLockOrMoveDown = (state) => {
  const moved = tryMove(state, 0, 1);

  if (!moved && state.started && !state.gameOver) {
    lockPiece(state);
    clearLines(state);
    if (!state.gameOver) {
      spawnNewPiece(state);
    }
  }
};

export function startGame(canvas) {
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context is not available");
  }

  const state = createState();

  attachInput(canvas, {
    onMoveLeft: () => tryMove(state, -1, 0),
    onMoveRight: () => tryMove(state, 1, 0),
    onSoftDrop: () => {
      const moved = tryMove(state, 0, 1);
      if (moved) {
        state.score += 1;
      } else {
        handleLockOrMoveDown(state);
      }
    },
    onRotate: () => tryRotate(state),
    onRestart: () => {
      if (!state.started) {
        state.started = true;
        return;
      }

      if (state.gameOver) {
        resetState(state);
        state.started = true;
      }
    },
  });

  let lastTime = performance.now();

  const loop = () => {
    const now = performance.now();
    const delta = now - lastTime;
    lastTime = now;

    if (state.started && !state.gameOver) {
      state.dropTimer += delta;

      while (state.dropTimer >= state.gravityInterval) {
        state.dropTimer -= state.gravityInterval;
        handleLockOrMoveDown(state);
        if (state.gameOver) break;
      }
    }

    if (state.started && !state.gameOver && state.currentPiece) {
      state.ghostPiece = computeGhostPiece(state);
    } else {
      state.ghostPiece = null;
    }

    render(ctx, canvas, state);
    requestAnimationFrame(loop);
  };

  loop();
}
