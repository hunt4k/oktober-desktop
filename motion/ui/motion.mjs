// Event-driven Oktober Black motion. First snapshots are rendered without entrances.
const operations = new WeakMap();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ease = { standard: 'cubic-bezier(.2,0,0,1)', emphasis: 'cubic-bezier(.05,.7,.1,1)', exit: 'cubic-bezier(.3,0,1,1)' };
async function play(node, frames, { duration = 280, delay = 0, easing = ease.emphasis } = {}) {
  operations.get(node)?.cancel();
  if (!node?.isConnected || !node.animate) return false;
  if (reduced.matches) frames = frames.map(({ opacity }) => ({ opacity }));
  const animation = node.animate(frames, { duration: reduced.matches ? Math.min(duration, 160) : duration, delay: reduced.matches ? 0 : delay, easing, fill: 'both' });
  operations.set(node, animation);
  try { await animation.finished; return operations.get(node) === animation; }
  catch { return false; }
  finally { animation.cancel(); if (operations.get(node) === animation) operations.delete(node); }
}
export function enter(node, { kind = 'feed', index = 0 } = {}) {
  if (index >= 5) return Promise.resolve(true);
  const frames = ['tab', 'view', 'start'].includes(kind) ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${kind === 'result' ? 8 : 4}px)`, ...(kind === 'result' ? { filter: 'blur(4px)' } : {}) }, { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }];
  return play(node, frames, {
    duration: kind === 'result' ? 480 : kind === 'tab' || kind === 'view' ? 160 : 280, delay: index * 40,
  });
}
export async function swap(node, apply, { first = false } = {}) {
  if (first || !node.isConnected) { apply(); return; }
  const old = node.cloneNode(true); old.removeAttribute('id'); old.setAttribute('aria-hidden', 'true'); old.classList.add('motion-old');
  old.inert = true;
  for (const element of [old, ...old.querySelectorAll('[id], [data-testid]')]) { element.removeAttribute('id'); element.removeAttribute('data-testid'); }
  const parent = node.parentElement; parent.classList.add('motion-swap-parent'); parent.append(old);
  old.style.left = `${node.offsetLeft}px`; old.style.top = `${node.offsetTop}px`; old.style.margin = '0'; old.style.width = `${node.offsetWidth}px`;
  // Semantic state changes immediately; only its visual presentation is delayed.
  apply();
  await Promise.all([play(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: ease.exit }).then(() => old.remove()),
    play(node, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 280, delay: 112 })]);
  old.remove();
}
export function popoverOpen(node) {
  const children = [...node.children]; children.forEach((child, index) => { void enter(child, { index }); });
  return play(node, [{ opacity: 0, transform: 'translateY(8px) scale(.98)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 280 });
}
export function popoverClose(node) {
  return play(node, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(4px)' }], { duration: 196, easing: ease.exit });
}
export function scrollFeed(feed) { feed.scrollTo({ top: feed.scrollHeight, behavior: reduced.matches ? 'instant' : 'smooth' }); }
export function slideTab(underline, tab) {
  underline.style.width = `${tab.offsetWidth}px`; underline.style.transform = `translateX(${tab.offsetLeft}px)`;
}
