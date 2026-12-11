export function setupScratchReveal(button) {
  const reveal = () => {
    button.classList.add("revealed");
    button.disabled = true;
  };
  button.onkeydown = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    reveal();
  };
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;

  let pointerId = null;
  let touchId = null;
  const useTouchEvents = "ontouchstart" in window && typeof TouchEvent !== "undefined";
  let start;
  let last;
  let strokeStarted = false;

  function prepareLayer(bounds) {
    canvas.width = Math.round(bounds.width);
    canvas.height = Math.round(bounds.height);
    canvas.setAttribute("aria-hidden", "true");
    const coating = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    coating.addColorStop(0, "#d794a9");
    coating.addColorStop(1, "#a04465");
    context.fillStyle = coating;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = Math.max(22, Math.min(36, canvas.height * .32));
    context.lineCap = "round";
    button.append(canvas);
    button.classList.add("has-scratch-layer");
  }

  function scratchedEnough() {
    const columns = 16;
    const rows = 12;
    const { width, height } = canvas;
    const pixels = context.getImageData(0, 0, width, height).data;
    let erased = 0;
    for (let row = 0; row < rows; row++) {
      const y = Math.floor((row + .5) * height / rows);
      for (let col = 0; col < columns; col++) {
        const x = Math.floor((col + .5) * width / columns);
        if (pixels[4 * (y * width + x) + 3] < 128) erased++;
      }
    }
    return erased >= columns * rows * .23;
  }

  function startStroke(input) {
    start = last = { x: input.clientX, y: input.clientY };
    strokeStarted = false;
  }

  function scratchTo(input) {
    if (button.disabled) return;
    const point = { x: input.clientX, y: input.clientY };
    if (!strokeStarted && Math.hypot(point.x - start.x, point.y - start.y) < 5) return;
    strokeStarted = true;
    const bounds = button.getBoundingClientRect();
    if (!canvas.isConnected) prepareLayer(bounds);
    const scaleX = canvas.width / bounds.width;
    const scaleY = canvas.height / bounds.height;
    context.beginPath();
    context.moveTo((last.x - bounds.left) * scaleX, (last.y - bounds.top) * scaleY);
    context.lineTo((point.x - bounds.left) * scaleX, (point.y - bounds.top) * scaleY);
    context.stroke();
    last = point;
    const acrossPanel = Math.abs(point.x - start.x) >= bounds.width * .62 ||
      Math.abs(point.y - start.y) >= bounds.height * .72;
    if (acrossPanel || scratchedEnough()) reveal();
  }

  button.onpointerdown = (event) => {
    if (useTouchEvents && event.pointerType === "touch") return;
    if (button.disabled || pointerId !== null || touchId !== null || event.button !== 0) return;
    pointerId = event.pointerId;
    startStroke(event);
    button.setPointerCapture(pointerId);
  };
  button.onpointermove = (event) => {
    if (pointerId === event.pointerId) scratchTo(event);
  };

  const finishStroke = (event) => {
    if (pointerId === event.pointerId) pointerId = null;
  };
  button.onpointerup = finishStroke;
  button.onpointercancel = finishStroke;
  button.onlostpointercapture = finishStroke;

  if (useTouchEvents) {
    button.addEventListener("touchstart", (event) => {
      if (button.disabled || touchId !== null || pointerId !== null) return;
      const touch = event.changedTouches[0];
      touchId = touch.identifier;
      event.preventDefault();
      startStroke(touch);
    }, { passive: false });
    button.addEventListener("touchmove", (event) => {
      if (touchId === null) return;
      const touch = Array.from(event.changedTouches).find((point) => point.identifier === touchId);
      if (!touch) return;
      event.preventDefault();
      scratchTo(touch);
    }, { passive: false });
    const finishTouch = (event) => {
      if (Array.from(event.changedTouches).some((point) => point.identifier === touchId)) {
        touchId = null;
      }
    };
    button.addEventListener("touchend", finishTouch);
    button.addEventListener("touchcancel", finishTouch);
  }
}
