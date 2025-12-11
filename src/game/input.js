const KEY_BINDINGS = {
  ArrowLeft: "onMoveLeft",
  ArrowRight: "onMoveRight",
  ArrowDown: "onSoftDrop",
  ArrowUp: "onRotate",
  Space: "onRotate",
  Enter: "onRestart",
};

export function attachInput(canvas, handlers = {}) {
  const handleKeyDown = (event) => {
    const handlerName = KEY_BINDINGS[event.code];

    if (handlerName && typeof handlers[handlerName] === "function") {
      event.preventDefault();
      handlers[handlerName]();
    }
  };

  let touchStart = null;

  const handleTouchStart = (event) => {
    if (event.touches.length === 0) return;
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
    event.preventDefault();
  };

  const handleTouchEnd = (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    const threshold = 35;

    event.preventDefault();

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx < threshold && absDy < threshold) {
      if (typeof handlers.onRestart === "function") {
        handlers.onRestart();
      }
      if (typeof handlers.onRotate === "function") {
        handlers.onRotate();
      }
      touchStart = null;
      return;
    }

    if (absDx > absDy) {
      if (dx > threshold && typeof handlers.onMoveRight === "function") {
        handlers.onMoveRight();
      } else if (dx < -threshold && typeof handlers.onMoveLeft === "function") {
        handlers.onMoveLeft();
      }
    } else if (dy > threshold && typeof handlers.onSoftDrop === "function") {
      handlers.onSoftDrop();
    }

    touchStart = null;
  };

  window.addEventListener("keydown", handleKeyDown);
  canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
  canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
  canvas.addEventListener("click", () => {
    if (typeof handlers.onRestart === "function") {
      handlers.onRestart();
    }
  });

  // TODO: add finer-grained swipe detection (speed/direction) if needed for more nuanced controls.
}
