// Decorations stay separate from the editable invitation and never receive clicks.
let dispose = () => {};
export function setupMotion(root, config) {
  dispose();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  try {
    paused = localStorage.getItem("invite-motion-paused") === "true";
  } catch {}
  let hero = root.querySelector(':scope > .wedding-title-page + *') || root.firstElementChild;
  if (hero.tagName === "IMG") {
    const frame = document.createElement("div");
    hero.before(frame);
    frame.append(hero);
    hero = frame;
  }
  const cards = [
    hero,
    ...root.querySelectorAll(".events > *"),
  ];
  const sections = [...root.querySelectorAll(".section")];
  const surfaces = [...cards, ...sections];
  const button = document.createElement("button");
  button.className = "motion-toggle";
  button.type = "button";
  root.append(button);
  function sync() {
    root.classList.toggle(
      "motion-paused",
      paused || reduced.matches || document.hidden,
    );
    button.textContent = reduced.matches
      ? "Motion off"
      : paused
        ? "✧ Play motion"
        : "Ⅱ Pause motion";
    button.setAttribute("aria-pressed", String(paused || reduced.matches));
    button.setAttribute(
      "aria-label",
      reduced.matches
        ? "Motion disabled by your device preference"
        : paused
          ? "Play decorative animations"
          : "Pause decorative animations",
    );
    button.disabled = reduced.matches;
  }
  button.onclick = () => {
    paused = !paused;
    try {
      localStorage.setItem("invite-motion-paused", String(paused));
    } catch {}
    sync();
  };
  surfaces.forEach((card, index) => {
    card.classList.add("motion-card");
    const title =
      index > 0 && index < cards.length ? config.events[index - 1].title : "";
    const night = /sangeet|soiree/i.test(title);
    const haldi = /haldi/i.test(title);
    card.classList.toggle("motion-haldi", haldi);
    card.classList.toggle("motion-night", night);
    const layer = document.createElement("div");
    layer.className = "motion-layer";
    layer.setAttribute("aria-hidden", "true");
    const isSection = index >= cards.length;
    const count = isSection ? 4 : 10;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("i");
      const lantern = night && i < 4;
      particle.className = lantern
        ? "moving-lantern"
        : isSection || night
          ? "gold-dust"
          : "falling-petal";
      // Side lanes leave the names, dates and venue text unobscured.
      const x = i % 2 ? 86 + ((i * 7) % 11) : 3 + ((i * 7) % 11);
      particle.style.cssText = `--x:${x}%;--duration:${lantern ? 22 + i * 3 : 15 + (i % 5) * 2}s;--delay:-${i * 3.7}s;--size:${lantern ? 27 + i * 4 : isSection ? 4 : 10 + (i % 3) * 3}px;--drift:${i % 2 ? -12 : 12}px;--turn:${i % 2 ? 230 : -180}deg;`;
      layer.append(particle);
    }
    if (!isSection) {
      for (let i = 0; i < 7; i++) {
        const light = document.createElement("i");
        light.className = "fairy-light";
        light.style.cssText = `left:${8 + i * 14}%;top:${4 + (i % 3) * 4}%;--delay:-${i * 0.8}s;`;
        layer.append(light);
      }
    }
    card.append(layer);
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) =>
        entry.target.classList.toggle("motion-visible", entry.isIntersecting),
      );
    },
    { threshold: 0.01 },
  );
  surfaces.forEach((card) => observer.observe(card));
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
  dispose = () => {
    observer.disconnect();
    reduced.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    button.remove();
    surfaces.forEach((card) => card.querySelector(".motion-layer")?.remove());
  };
}
