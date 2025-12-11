import { attachInput } from "./input.js";
import { render } from "./render.js";

export function startGame(canvas) {
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context is not available");
  }

  const state = {
    running: true,
    time: 0,
  };

  attachInput(canvas, {
    onMoveLeft: () => console.log("left"),
    onMoveRight: () => console.log("right"),
    onSoftDrop: () => console.log("soft drop"),
    onRotate: () => console.log("rotate"),
    onRestart: () => console.log("restart"),
  });

  let lastTimestamp = performance.now();

  const loop = (timestamp) => {
    const delta = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    if (!state.running) {
      return;
    }

    state.time += delta;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    render(ctx, canvas, state);

    requestAnimationFrame(loop);
  };

  requestAnimationFrame((timestamp) => {
    lastTimestamp = timestamp;
    loop(timestamp);
  });
}
