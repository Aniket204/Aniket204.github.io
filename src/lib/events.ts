/** Tiny cross-component event names (dispatched on window). */
export const EVT = {
  /** Boot sequence finished — hero intro may play. */
  ready: 'am:ready',
  /** Toggle Stack Lab throw mode (command palette → StackLab). */
  throw: 'am:throw',
  /** Open the command palette. */
  palette: 'am:palette',
} as const;

export const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }));

let ready = false;
export const isReady = () => ready;
/** Called once by <Boot/> when the intro overlay has gone. */
export function markReady() {
  if (ready) return;
  ready = true;
  emit(EVT.ready);
}
/** Run cb once the site is ready (immediately if it already is). Returns an unsubscribe. */
export function onReady(cb: () => void): () => void {
  if (ready) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener(EVT.ready, h, { once: true });
  return () => window.removeEventListener(EVT.ready, h);
}
