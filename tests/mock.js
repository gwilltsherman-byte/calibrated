/* dev only: gives one framed copy of the app its own storage and connects it to the pretend account server in tests/sync.html */
(() => {
  const q = new URLSearchParams(location.search), dev = q.get('d') || 'A', open0 = IDBFactory.prototype.open, BC = window.BroadcastChannel;
  IDBFactory.prototype.open = function (n, v) { if (parent.server.dev(dev).noidb) throw new Error('blocked'); return open0.call(this, n + '-test-' + dev, v); };
  window.BroadcastChannel = class extends BC { constructor(n) { super(n + '-test-' + dev); } };
  if (parent.server.dev(dev).noidb) Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  if (navigator.serviceWorker) navigator.serviceWorker.register = async () => {}; /* the offline copy has its own test */
  if (!q.get('out')) window.claude = parent.server.claudeFor(dev, q.get('u') || 'u1');
  /* ios=tab is Safari on an iPhone, ios=app the same page opened from the Home Screen */
  if (q.get('ios')) {
    const me = parent.server.dev(dev), put = (o, k, get) => Object.defineProperty(o, k, { configurable: true, get }); me.shared = []; me.asked = 0;
    put(navigator, 'userAgent', () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'); put(navigator, 'maxTouchPoints', () => 5); put(navigator, 'standalone', () => q.get('ios') === 'app');
    put(navigator, 'canShare', () => () => true); put(navigator, 'share', () => async d => { if (me.refuse) throw new DOMException('', me.refuse); me.shared.push(d); });
    put(navigator.storage, 'persisted', () => async () => false); put(navigator.storage, 'persist', () => async () => { me.asked++; return true; });
  }
})();
