export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

const PIECE_TYPES = ["I", "O", "T", "J", "L", "S", "Z"];
const TYPE_TO_ID = PIECE_TYPES.reduce((acc, type, index) => {
  acc[type] = index + 1;
  return acc;
}, {});

const BASE_SHAPES = {
  I: [
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
    { x: 3, y: 1 },
  ],
  O: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
  T: [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  J: [
    { x: 0, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  L: [
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  S: [
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
  Z: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
};

const rotatePointCW = ({ x, y }) => ({ x: y, y: -x });

const normalizeShape = (shape) => {
  const minX = Math.min(...shape.map((p) => p.x));
  const minY = Math.min(...shape.map((p) => p.y));
  return shape.map((p) => ({ x: p.x - minX, y: p.y - minY }));
};

const generateRotations = (base) => {
  const rotations = [];
  let current = base;

  for (let i = 0; i < 4; i += 1) {
    rotations.push(normalizeShape(current));
    current = current.map(rotatePointCW);
  }

  return rotations;
};

const SHAPES = Object.fromEntries(
  PIECE_TYPES.map((type) => [type, generateRotations(BASE_SHAPES[type])]),
);

export const createEmptyBoard = () =>
  Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0));

export const createRandomPiece = () => {
  const type = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
  const rotationCount = SHAPES[type].length;
  const rotationIndex = Math.floor(Math.random() * rotationCount);

  return {
    type,
    id: TYPE_TO_ID[type],
    rotationIndex,
    rotationCount,
    x: Math.floor(BOARD_WIDTH / 2) - 1,
    y: 0,
  };
};

export const getBlocksForPiece = (piece) => {
  const rotations = SHAPES[piece.type];
  const shape = rotations[piece.rotationIndex % rotations.length];
  return shape.map(({ x, y }) => ({ x: piece.x + x, y: piece.y + y }));
};

export const clonePiece = (piece) => ({ ...piece });

export { PIECE_TYPES, TYPE_TO_ID, SHAPES };
