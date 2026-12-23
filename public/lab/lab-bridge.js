/*
 * Portfolio Lab bridge — loaded by every specimen in /public/lab/<slug>/.
 *
 * - `?mode=preview`: the specimen is shown scaled down on the Lab slide stack
 *   with pointer events disabled, so a slow "ghost pointer" demonstrates the
 *   interaction on a loop. Optional `window.__labReset()` restarts the piece.
 * - Parent (same origin) messages on channel `portfolio-lab`:
 *   { type: 'mode', mode: 'preview' | 'live' }, { type: 'reset' },
 *   { type: 'language', language: 'zh' | 'en' }.
 * - Child → parent: { type: 'ready' }, { type: 'escape' }.
 */
(() => {
  const CHANNEL = 'portfolio-lab';
  const LOOP_MS = 12000;
  const WANDER_MS = 8600;
  const params = new URLSearchParams(window.location.search);
  let mode = params.get('mode') === 'preview' ? 'preview' : 'live';
  let ghostRaf = 0;
  let ghostStart = 0;
  let ghostOut = false;
  const root = document.documentElement;

  const post = (message) => {
    if (window.parent === window) return;
    window.parent.postMessage(
      { channel: CHANNEL, ...message },
      window.location.origin,
    );
  };

  const emit = (type, x, y) => {
    window.dispatchEvent(
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }),
    );
  };

  const reset = () => {
    if (typeof window.__labReset === 'function') window.__labReset();
  };

  const ghostTick = (now) => {
    if (mode !== 'preview') return;
    if (!ghostStart) ghostStart = now;
    let t = now - ghostStart;
    if (t > LOOP_MS) {
      ghostStart = now;
      t = 0;
      ghostOut = false;
      reset();
    }
    if (t < WANDER_MS) {
      const u = t / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = w * (0.5 + 0.34 * Math.sin(u * 0.82) * Math.cos(u * 0.21));
      const y = h * (0.5 + 0.24 * Math.sin(u * 1.31 + 0.6));
      emit('mousemove', x, y);
    } else if (!ghostOut) {
      ghostOut = true;
      emit('mouseout', -1000, -1000);
    }
    ghostRaf = window.requestAnimationFrame(ghostTick);
  };

  const setMode = (next) => {
    if (next === mode && (next === 'live' || ghostRaf)) return;
    mode = next;
    root.dataset.labMode = mode;
    window.cancelAnimationFrame(ghostRaf);
    ghostRaf = 0;
    ghostStart = 0;
    ghostOut = false;
    emit('mouseout', -1000, -1000);
    reset();
    if (mode === 'preview') {
      ghostRaf = window.requestAnimationFrame(ghostTick);
    }
  };

  const setLanguage = (language) => {
    const lang = language === 'en' ? 'en' : 'zh';
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-lab-zh]').forEach((node) => {
      node.textContent =
        node.getAttribute(lang === 'en' ? 'data-lab-en' : 'data-lab-zh') ?? '';
    });
  };

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.source !== window.parent) return;
    const data = event.data;
    if (!data || data.channel !== CHANNEL) return;
    if (data.type === 'mode')
      setMode(data.mode === 'preview' ? 'preview' : 'live');
    if (data.type === 'reset') reset();
    if (data.type === 'language') setLanguage(data.language);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') post({ type: 'escape' });
  });

  root.dataset.labMode = mode;
  if (window.parent !== window) root.dataset.labEmbedded = 'true';
  const lang = params.get('lang');
  if (lang) setLanguage(lang);

  const start = () => {
    if (mode === 'preview') ghostRaf = window.requestAnimationFrame(ghostTick);
    post({ type: 'ready' });
  };
  if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
})();
