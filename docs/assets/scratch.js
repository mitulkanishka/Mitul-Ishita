export function setupScratchReveal(button) {
  const reveal = () => {
    if (button.disabled) return;
    button.classList.add("revealed");
    button.disabled = true;
    button.dispatchEvent(new CustomEvent("scratch-reveal", { bubbles: true }));
  };
  button.onkeydown = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    reveal();
  };
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  const brush = document.createElement("canvas");
  brush.width = brush.height = 64;
  const ink = brush.getContext("2d");
  const brushEdge = ink.createRadialGradient(32, 32, 19, 32, 32, 32);
  brushEdge.addColorStop(0, "#000");
  brushEdge.addColorStop(.72, "#000b");
  brushEdge.addColorStop(1, "#0000");
  ink.beginPath();
  for (let i = 0; i < 36; i++) {
    const angle = Math.PI * 2 * i / 36;
    const radius = 27 + 4 * Math.sin(i * 2.3);
    ink.lineTo(32 + radius * Math.cos(angle), 32 + radius * Math.sin(angle));
  }
  ink.closePath();
  ink.fillStyle = brushEdge;
  ink.fill();

  let pointerId = null;
  let touchId = null;
  const useTouchEvents = "ontouchstart" in window && typeof TouchEvent !== "undefined";
  let start;
  let last;
  let strokeStarted = false;
  let brushWidth;

  function prepareLayer(bounds) {
    canvas.width = Math.round(bounds.width);
    canvas.height = Math.round(bounds.height);
    canvas.setAttribute("aria-hidden", "true");
    const coating = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    coating.addColorStop(0, "#d794a9");
    coating.addColorStop(1, "#a04465");
    context.fillStyle = coating;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#fff9e43b";
    for (let y = 3; y < canvas.height; y += 5) {
      for (let x = 3; x < canvas.width; x += 6) {
        context.fillRect(x + (y % 4), y + (x % 3), 1, 1);
      }
    }
    context.fillStyle = "#fff7ec";
    context.font = "12px Georgia";
    context.letterSpacing = "2px";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(button.textContent.trim().replace(/\s+/g, " "), canvas.width / 2, canvas.height / 2);
    context.globalCompositeOperation = "destination-out";
    brushWidth = Math.max(16, Math.min(41, canvas.height * .2));
    button.append(canvas);
    button.classList.add("has-scratch-layer");
  }

  function scratchedEnough() {
    const columns = 30;
    const rows = 24;
    const { width, height } = canvas;
    const pixels = context.getImageData(0, 0, width, height).data;
    let erased = 0;
    for (let row = 0; row < rows; row++) {
      const y = Math.floor((row + .5) * height / rows);
      for (let col = 0; col < columns; col++) {
        const x = Math.floor((col + .5) * width / columns);
        erased += 1 - pixels[4 * (y * width + x) + 3] / 255;
      }
    }
    return erased >= columns * rows * .41;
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
    const fromX = (last.x - bounds.left) * scaleX;
    const fromY = (last.y - bounds.top) * scaleY;
    const deltaX = (point.x - last.x) * scaleX;
    const deltaY = (point.y - last.y) * scaleY;
    const steps = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaY) / (brushWidth * .13)));
    for (let i = 0; i <= steps; i++) {
      const x = fromX + deltaX * i / steps;
      const y = fromY + deltaY * i / steps;
      context.drawImage(brush, x - brushWidth / 2, y - brushWidth / 2, brushWidth, brushWidth);
    }
    last = point;
    if (scratchedEnough()) reveal();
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
