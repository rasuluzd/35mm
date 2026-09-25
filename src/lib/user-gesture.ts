// iPhones in Low Power Mode, or with Safari's video previews turned off, refuse to start even muted videos by
// themselves; only a press lets them play. Every preview listens here and tries again inside the visitor's next tap,
// click or key press (the call happens during that event, so the browser counts it as the visitor's own).
const EVENT = "35mm:gesture";
let listening = false;

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const fire = () => window.dispatchEvent(new Event(EVENT));
  for (const type of ["touchend", "click", "keydown"]) window.addEventListener(type, fire, { capture: true, passive: true });
}

/** Calls `retry` during each of the visitor's presses. Returns the unsubscribe. */
export function onUserGesture(retry: () => void) {
  listen();
  window.addEventListener(EVENT, retry);
  return () => window.removeEventListener(EVENT, retry);
}
