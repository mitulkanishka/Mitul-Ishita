const resizeMessage = "wedding-rsvp:height";
let removeResizeListener;

function isFrameOrChild(sender, frameWindow) {
  // Apps Script puts the form in a sandboxed child of the web app frame.
  while (sender) {
    if (sender === frameWindow) return true;
    const parent = sender.parent;
    if (parent === sender) break;
    sender = parent;
  }
  return false;
}

export function embedRsvp(form, url) {
  removeResizeListener?.();
  removeResizeListener = undefined;

  let endpoint;
  try {
    endpoint = new URL(url);
  } catch {
    return false;
  }
  if (endpoint.origin !== "https://script.google.com" ||
      !/^\/macros\/s\/[^/]+\/exec$/.test(endpoint.pathname)) return false;

  const frame = document.createElement("iframe");
  frame.setAttribute("credentialless", "");
  frame.title = "RSVP — name, number, attendance and travel";
  frame.className = "sheet-rsvp";

  function onResize(event) {
    const { type, height } = event.data ?? {};
    if (type !== resizeMessage || !Number.isFinite(height) || height < 120 || height > 4096) return; // Tiny heights come from the form measuring itself while the invitation is still hidden.
    const fromAppsScript = event.origin === endpoint.origin ||
      /^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/.test(event.origin);
    if (!fromAppsScript || !isFrameOrChild(event.source, frame.contentWindow)) return;
    frame.style.height = `${Math.ceil(height)}px`;
  }

  window.addEventListener("message", onResize);
  removeResizeListener = () => window.removeEventListener("message", onResize);
  frame.loading = "lazy"; // app.js switches this to eager once the page has loaded
  frame.src = endpoint.href;
  form.replaceWith(frame);
  return true;
}
