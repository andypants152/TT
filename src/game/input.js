const keyToHandler = {
  ArrowLeft: "onMoveLeft",
  ArrowRight: "onMoveRight",
  ArrowDown: "onSoftDrop",
  ArrowUp: "onRotate",
  Space: "onRotate",
};

export function attachInput(canvas, handlers = {}) {
  const handleKeyDown = (event) => {
    const handlerName = keyToHandler[event.code];

    if (handlerName && typeof handlers[handlerName] === "function") {
      event.preventDefault();
      handlers[handlerName]();
    }
  };

  const handleTap = (event) => {
    event.preventDefault();

    if (typeof handlers.onRestart === "function") {
      handlers.onRestart();
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  canvas.addEventListener("click", handleTap);
  canvas.addEventListener("touchend", handleTap, { passive: false });

  // TODO: add swipe gestures (left/right/down) and tap-to-rotate for touch controls.
}
