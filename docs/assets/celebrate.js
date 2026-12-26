// Party-popper burst for the scratch reveal: mixed keepsakes blow out from the
// scratched card, then stay floating around the countdown.
const palette = ["#813947", "#d37789", "#e8a3b5", "#d7a356", "#f2a93b", "#9db17c", "#fff3d6"];

const shapes = {
  heart: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 21s-7.6-4.6-9.6-9.4C.9 8.1 3 4.4 6.6 4.4c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.6 0 5.7 3.7 4.2 7.2C19.6 16.4 12 21 12 21z"/></svg>`,
  flower: c => `<svg viewBox="-12 -12 24 24">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="4.6" ry="7.4" cy="-5.6" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="3.4" fill="#e9b949"/></svg>`,
  sparkle: c => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 0c.8 6.4 5.2 10.9 12 12-6.8 1.1-11.2 5.6-12 12-.8-6.4-5.2-10.9-12-12C6.8 10.9 11.2 6.4 12 0z"/></svg>`,
  balloon: c => `<svg viewBox="0 0 24 40"><path d="M12 29c-1 4 2 6 0 11" fill="none" stroke="#b8925a" stroke-width=".9"/><ellipse cx="12" cy="13" rx="10" ry="12.5" fill="${c}"/><ellipse cx="8" cy="8" rx="2.6" ry="4" fill="#fff" opacity=".35"/><path d="M10 25.3h4l-2 3.2z" fill="${c}"/></svg>`,
  petal: c => `<svg viewBox="0 0 20 24"><path fill="${c}" d="M10 0C16 5 20 11 17 18c-2 5-12 8-14 1C1 13 4 5 10 0z"/><path d="M10 3c-1 6-1 11 0 18" stroke="#fff" stroke-opacity=".35" fill="none"/></svg>`,
  ribbon: c => `<svg viewBox="0 0 10 28"><path d="M5 1c5 4-5 9 0 13s-5 9 0 13" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
};
const kinds = ["heart", "flower", "sparkle", "petal", "ribbon", "heart", "flower", "petal", "balloon", "sparkle"];
const random = (min, max) => min + Math.random() * (max - min);
const pick = list => list[Math.floor(Math.random() * list.length)];

export function celebrate(section, from, avoid) {
  section.querySelector(".celebration")?.remove();
  const box = section.getBoundingClientRect();
  const origin = { x: from.left + from.width / 2 - box.left, y: from.top + from.height / 2 - box.top };
  const keepClear = avoid && {
    left: avoid.left - box.left - 8, right: avoid.right - box.left + 8,
    top: avoid.top - box.top - 8, bottom: avoid.bottom - box.top + 8,
  };
  const layer = document.createElement("div");
  layer.className = "celebration";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `--ox:${origin.x}px;--oy:${origin.y}px`;
  layer.innerHTML = '<span class="pop-flash"></span><span class="pop-ring"></span><span class="pop-ring pop-ring--late"></span>';

  const count = box.width < 380 ? 48 : 58;
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    // Spread evenly around the burst, then pick a landing spot that leaves the date and digits readable.
    let x, y, tries = 0;
    do {
      const angle = (i / count) * Math.PI * 2 + random(-.25, .25);
      const reach = random(.45, 1.05) * Math.max(box.width, box.height) * .62;
      x = Math.min(box.width - 14, Math.max(14, origin.x + Math.cos(angle) * reach));
      y = Math.min(box.height - 14, Math.max(14, origin.y + Math.sin(angle) * reach * .9));
    } while (keepClear && ++tries < 12 && x > keepClear.left && x < keepClear.right && y > keepClear.top && y < keepClear.bottom);
    const size = kind === "balloon" ? random(24, 34) : kind === "ribbon" ? random(10, 13) : random(14, 26);
    const piece = document.createElement("span");
    piece.className = `pop pop--${kind}`;
    piece.style.cssText = [
      `--tx:${(x - origin.x).toFixed(1)}px`, `--ty:${(y - origin.y).toFixed(1)}px`,
      `--size:${size.toFixed(1)}px`, `--rot:${random(-200, 200).toFixed(0)}deg`,
      `--delay:${random(0, .18).toFixed(2)}s`, `--burst:${random(.9, 1.35).toFixed(2)}s`,
      `--float:${random(3.2, 6.5).toFixed(2)}s`, `--sway:${random(-14, 14).toFixed(1)}px`,
      `--bob:${random(-18, -7).toFixed(1)}px`, `--spin:${random(-35, 35).toFixed(0)}deg`,
      `--rest:${random(.62, .95).toFixed(2)}`,
    ].join(";");
    piece.innerHTML = `<span class="pop-float">${shapes[kind](pick(kind === "sparkle" ? ["#d7a356", "#e9c46a", "#fff3d6"] : palette))}</span>`;
    layer.append(piece);
  }

  // A few hearts and balloons keep drifting up behind everything after the burst.
  for (let i = 0; i < 8; i++) {
    const kind = i % 3 ? "heart" : "balloon";
    const riser = document.createElement("span");
    riser.className = `pop-rise pop--${kind}`;
    riser.style.cssText = `--x:${(5 + i * 12.5 + random(-4, 4)).toFixed(1)}%;--size:${(kind === "balloon" ? random(26, 36) : random(15, 22)).toFixed(1)}px;--rise:${random(9, 15).toFixed(1)}s;--delay:${(1.1 + i * 1.3).toFixed(1)}s;--sway:${random(-22, 22).toFixed(0)}px`;
    riser.innerHTML = shapes[kind](pick(palette.slice(0, 5)));
    layer.append(riser);
  }

  section.append(layer);
  section.classList.remove("celebrating");
  void section.offsetWidth;
  section.classList.add("celebrating");
  navigator.vibrate?.([18, 40, 26]);
}
