(() => {
  'use strict';
  if (window.__leet4modiContent) return;
  window.__leet4modiContent = true;

  const HOST_ID = 'leet4modi-host';
  const DEFAULTS = { votes: 0, congressVotes: 0, sound: true, widget: true, history: [], lastAcceptedAt: 0 };

  const state = { ...DEFAULTS };

  const nf = new Intl.NumberFormat('en-IN');
  const fmt = (n) => nf.format(Math.max(0, n || 0));

  // ---------- CSS ----------
  const CSS = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  display: block;
  pointer-events: none;
  z-index: 2147483647;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: #14100a;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
* { box-sizing: border-box; }
button { font: inherit; }

.l4m-toast {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 372px;
  max-width: calc(100vw - 32px);
  pointer-events: auto;
  background: #fffdf5;
  border: 1px solid #d9c9a3;
  border-radius: 14px;
  box-shadow: 0 18px 50px -12px rgba(24, 16, 4, .35), 0 2px 0 rgba(255,255,255,.9) inset;
  overflow: hidden;
  opacity: 0;
  transform: translateY(-14px) scale(.96);
  transition: opacity .28s ease, transform .42s cubic-bezier(.16,1.2,.3,1);
  will-change: transform, opacity;
}
.l4m-toast.is-on { opacity: 1; transform: translateY(0) scale(1); }
.l4m-toast.is-leaving { opacity: 0; transform: translateY(-10px) scale(.97); transition-duration: .22s; }
.l4m-toast[hidden] { display: none !important; }

.l4m-toast__flag {
  position: absolute;
  inset: 0 0 auto 0;
  height: 6px;
  background: linear-gradient(to right, #FF9933 0 33.33%, #FFFFFF 33.33% 66.66%, #138808 66.66% 100%);
  border-bottom: 1px solid rgba(0,0,0,.06);
}

.l4m-toast__close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: rgba(20,16,10,.06);
  color: #6b5a3a;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: background .15s ease, color .15s ease;
  z-index: 2;
}
.l4m-toast__close:hover { background: rgba(20,16,10,.12); color: #14100a; }

.l4m-toast__inner { padding: 22px 20px 16px; position: relative; z-index: 1; }

.l4m-kicker {
  font-size: 9px;
  letter-spacing: .16em;
  text-transform: uppercase;
  color: #8a6d2f;
  font-weight: 700;
  margin-bottom: 6px;
}
.l4m-toast h2 {
  font-family: ui-serif, Georgia, "Times New Roman", serif;
  font-size: 25px;
  line-height: 1.05;
  margin: 0 0 8px;
  letter-spacing: -.02em;
  color: #14100a;
  text-transform: lowercase;
}
.l4m-toast h2 .hl {
  background: linear-gradient(transparent 62%, rgba(255,153,51,.4) 62%);
  padding: 0 2px;
}
.l4m-toast__sub {
  font-size: 13px;
  color: #5b5040;
  margin: 0 0 14px;
  line-height: 1.45;
}
.l4m-toast__sub strong { color: #14100a; font-weight: 700; }

.l4m-toast__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.l4m-stamp {
  display: inline-block;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: .1em;
  color: #000080;
  border: 2px solid #000080;
  border-radius: 4px;
  padding: 3px 7px;
  transform: rotate(-6deg);
  opacity: .82;
}
.l4m-total {
  font-size: 12px;
  color: #5b5040;
}
.l4m-total b {
  color: #14100a;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  margin-left: 3px;
}

.l4m-toast__timer {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 100%;
  background: linear-gradient(to right, #FF9933, #138808);
  transform-origin: left center;
  transform: scaleX(1);
}
.l4m-toast.is-on .l4m-toast__timer { animation: l4m-timer 8s linear forwards; }

.l4m-confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
.l4m-confetti i {
  position: absolute;
  top: -12px;
  width: 7px;
  height: 11px;
  border-radius: 1px;
  opacity: 0;
}
.l4m-confetti.is-on i { animation: l4m-fall 1.7s cubic-bezier(.2,.6,.4,1) forwards; }
.l4m-confetti i:nth-child(1)  { left: 6%;  background: #FF9933; animation-delay: .00s; --dr: 22px; }
.l4m-confetti i:nth-child(2)  { left: 14%; background: #FFFFFF; animation-delay: .06s; --dr: -18px; border:1px solid #d9c9a3; }
.l4m-confetti i:nth-child(3)  { left: 22%; background: #138808; animation-delay: .12s; --dr: 30px; }
.l4m-confetti i:nth-child(4)  { left: 30%; background: #FF9933; animation-delay: .03s; --dr: -26px; }
.l4m-confetti i:nth-child(5)  { left: 38%; background: #FFFFFF; animation-delay: .15s; --dr: 14px; border:1px solid #d9c9a3; }
.l4m-confetti i:nth-child(6)  { left: 46%; background: #138808; animation-delay: .08s; --dr: -32px; }
.l4m-confetti i:nth-child(7)  { left: 54%; background: #FF9933; animation-delay: .18s; --dr: 20px; }
.l4m-confetti i:nth-child(8)  { left: 62%; background: #FFFFFF; animation-delay: .05s; --dr: -12px; border:1px solid #d9c9a3; }
.l4m-confetti i:nth-child(9)  { left: 70%; background: #138808; animation-delay: .14s; --dr: 28px; }
.l4m-confetti i:nth-child(10) { left: 78%; background: #FF9933; animation-delay: .10s; --dr: -20px; }
.l4m-confetti i:nth-child(11) { left: 86%; background: #FFFFFF; animation-delay: .20s; --dr: 16px; border:1px solid #d9c9a3; }
.l4m-confetti i:nth-child(12) { left: 92%; background: #138808; animation-delay: .02s; --dr: -24px; }

/* Widget */
.l4m-widget {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px 10px 10px;
  background: #fffdf5;
  border: 1px solid #d9c9a3;
  border-radius: 999px;
  box-shadow: 0 10px 30px -12px rgba(24,16,4,.4);
  pointer-events: auto;
  cursor: default;
  transition: opacity .25s ease, transform .25s ease;
  max-width: calc(100vw - 32px);
}
.l4m-widget.is-off { opacity: 0; transform: translateY(8px) scale(.96); pointer-events: none; }
.l4m-widget.is-bump { animation: l4m-bump .5s cubic-bezier(.2,1.4,.4,1); }

.l4m-widget__icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(180deg, #FF9933 0 33%, #FFFFFF 33% 66%, #138808 66% 100%);
  border: 1px solid rgba(0,0,0,.08);
  display: grid;
  place-items: center;
  color: #000080;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
}
.l4m-widget__icon svg { width: 16px; height: 16px; }

.l4m-widget__body { display: flex; flex-direction: column; line-height: 1; gap: 3px; }
.l4m-widget__label {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: .14em;
  color: #8a6d2f;
}
.l4m-widget__counts {
  display: flex;
  gap: 9px;
  font-size: 9px;
  font-weight: 800;
  color: #8a6d2f;
  white-space: nowrap;
}
.l4m-widget__counts b {
  font-size: 15px;
  color: #14100a;
  font-variant-numeric: tabular-nums;
}

.l4m-widget__note {
  font-size: 9px;
  color: #a0906f;
  margin-left: 4px;
  align-self: flex-end;
  margin-bottom: 1px;
}

/* Animations */
@keyframes l4m-in { from { opacity:0; transform: translateY(-12px) scale(.96);} to { opacity:1; transform: translateY(0) scale(1);} }
@keyframes l4m-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes l4m-bump { 0% { transform: scale(1); } 35% { transform: scale(1.06); } 100% { transform: scale(1); } }
@keyframes l4m-fall {
  0% { opacity: 0; transform: translate3d(0,-8px,0) rotate(0deg); }
  10% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(var(--dr), 170px, 0) rotate(540deg); }
}

@media (prefers-reduced-motion: reduce) {
  .l4m-toast, .l4m-widget { transition: none !important; animation: none !important; }
  .l4m-toast__timer { animation: none !important; }
  .l4m-confetti.is-on i { animation: none !important; opacity: 0; }
}

@media (max-width: 480px) {
  .l4m-toast { width: calc(100vw - 24px); right: 12px; top: 12px; }
  .l4m-widget { right: 12px; bottom: 12px; }
}
`;

  // ---------- Markup ----------
  const MARKUP = `
<div class="l4m-toast" id="toast" role="status" aria-live="polite" hidden>
  <div class="l4m-toast__flag"></div>
  <button class="l4m-toast__close" id="close" aria-label="Dismiss toast">×</button>
  <div class="l4m-confetti" id="confetti" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
  </div>
  <div class="l4m-toast__inner">
    <div class="l4m-kicker">Election Commission of LeetCode</div>
    <h2><span class="hl" id="toastTitle">app ache nagrik hai</span></h2>
    <p class="l4m-toast__sub" id="toastSub">Accepted adds a vote to Modi ji; failed submissions add a vote to Congress.</p>
    <div class="l4m-toast__meta">
      <span class="l4m-stamp">EVM verified ✓</span>
      <span class="l4m-total">Tally: <b id="toastTotal">Modi 0 · Congress 0</b></span>
    </div>
    <div class="l4m-toast__timer"></div>
  </div>
</div>
<div class="l4m-widget" id="widget" title="Accepted = Modi ji; failed submissions = Congress.">
  <div class="l4m-widget__icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 11l9-8 9 8"/>
      <path d="M5 10v10h14V10"/>
      <path d="M9 20v-6h6v6"/>
      <path d="M12 6v2"/>
    </svg>
  </div>
  <div class="l4m-widget__body">
    <div class="l4m-widget__label">VOTE TALLY</div>
    <div class="l4m-widget__counts"><span>MODI <b id="count">0</b></span><span>CONGRESS <b id="congressCount">0</b></span></div>
  </div>
  <div class="l4m-widget__note">trust me bro</div>
</div>
`;

  // ---------- State ----------
  let root, shadow;
  let toastEl, closeBtn, confettiEl, toastTotalEl, toastSubEl, toastTitleEl;
  let widgetEl, countEl, congressCountEl;
  let hideTimer = null;

  // Detection state
  let armed = false;
  let armedAt = 0;
  let sawPending = false;
  let baselineAccepted = false;
  let baselineFailed = false;
  let countedForArm = false;
  let lastCountAt = 0;
  let lastPendingAt = 0;
  const countedIds = new Set();

  // ---------- Build UI ----------
  function buildUI() {
    const host = document.createElement('div');
    host.id = HOST_ID;
    (document.body || document.documentElement).appendChild(host);
    shadow = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      shadow.adoptedStyleSheets = [sheet];
    } catch (e) {
      const style = document.createElement('style');
      style.textContent = CSS;
      shadow.appendChild(style);
    }
    const wrap = document.createElement('div');
    wrap.innerHTML = MARKUP;
    shadow.appendChild(wrap);

    toastEl = shadow.getElementById('toast');
    closeBtn = shadow.getElementById('close');
    confettiEl = shadow.getElementById('confetti');
    toastTotalEl = shadow.getElementById('toastTotal');
    toastSubEl = shadow.getElementById('toastSub');
    toastTitleEl = shadow.getElementById('toastTitle');
    widgetEl = shadow.getElementById('widget');
    countEl = shadow.getElementById('count');
    congressCountEl = shadow.getElementById('congressCount');

    closeBtn.addEventListener('click', () => hideToast(true));
    widgetEl.addEventListener('dblclick', () => {
      // quick peek: re-show last toast without counting
      showToast(null, { sound: false, confetti: false });
    });

    applyWidget();
    setVotes(state.votes || 0, false);
  }

  function setVotes(votes, bump) {
    state.votes = Math.max(0, votes || 0);
    if (countEl) countEl.textContent = fmt(state.votes);
    renderCongressVotes();
    if (toastTotalEl) toastTotalEl.textContent = `Modi ${fmt(state.votes)} · Congress ${fmt(state.congressVotes)}`;
    if (bump && widgetEl) {
      widgetEl.classList.remove('is-bump');
      void widgetEl.offsetWidth;
      widgetEl.classList.add('is-bump');
    }
  }

  function setCongressVotes(votes) {
    state.congressVotes = Math.max(0, votes || 0);
    renderCongressVotes();
    if (toastTotalEl) toastTotalEl.textContent = `Modi ${fmt(state.votes)} · Congress ${fmt(state.congressVotes)}`;
  }

  function renderCongressVotes() {
    if (congressCountEl) congressCountEl.textContent = fmt(state.congressVotes);
  }

  function applyWidget() {
    if (!widgetEl) return;
    if (state.widget === false) widgetEl.classList.add('is-off');
    else widgetEl.classList.remove('is-off');
  }

  function showToast(result, opts) {
    opts = opts || {};
    if (!toastEl) return;
    if (result && toastTitleEl) {
      toastTitleEl.textContent = result === 'failed' ? 'aap dimagi naxal hai' : 'app ache nagrik hai';
    }
    if (result && toastSubEl) {
      toastSubEl.textContent = result === 'accepted'
        ? 'Solution accepted. +1 vote credited to Modi ji.'
        : 'Solution failed. +1 vote credited to Congress.';
    }
    if (toastTotalEl) toastTotalEl.textContent = `Modi ${fmt(state.votes)} · Congress ${fmt(state.congressVotes)}`;
    toastEl.removeAttribute('hidden');
    // restart animations
    toastEl.classList.remove('is-on', 'is-leaving');
    confettiEl.classList.remove('is-on');
    void toastEl.offsetWidth;
    toastEl.classList.add('is-on');
    if (opts.confetti !== false) {
      void confettiEl.offsetWidth;
      confettiEl.classList.add('is-on');
    }
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => hideToast(false), 8000);
    if (opts.sound !== false) playChime();
  }

  function hideToast(manual) {
    if (!toastEl) return;
    toastEl.classList.remove('is-on');
    toastEl.classList.add('is-leaving');
    clearTimeout(hideTimer);
    setTimeout(() => {
      if (toastEl) {
        toastEl.classList.remove('is-leaving');
        toastEl.setAttribute('hidden', '');
      }
    }, 240);
  }

  // ---------- Audio ----------
  let audioCtx = null;
  function unlockAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
  }
  function playChime() {
    if (state.sound === false) return;
    unlockAudio();
    if (!audioCtx) return;
    try {
      const t = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        const start = t + i * 0.09;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.13, start + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
        o.connect(g).connect(audioCtx.destination);
        o.start(start);
        o.stop(start + 0.45);
      });
    } catch (e) {}
  }

  // ---------- Detection ----------
  function getSlug() {
    const m = location.pathname.match(/\/problems\/([^/]+)/);
    return m ? m[1] : 'problem';
  }

  function armSubmission() {
    armed = true;
    armedAt = Date.now();
    sawPending = false;
    const baseline = readVerdict();
    baselineAccepted = baseline === 'accepted';
    baselineFailed = FAILED_VERDICTS.has(baseline);
    countedForArm = false;
    unlockAudio();
  }

  const RESULT_SELECTOR = '[data-e2e-locator="console-result"], [data-e2e-locator="submission-result"]';
  const VERDICT_RE = /^(accepted|wrong answer|time limit exceeded|memory limit exceeded|output limit exceeded|runtime error|compile error|pending|judging|started|queued|internal error)/i;
  const FAILED_VERDICTS = new Set(['wrong answer', 'time limit exceeded', 'memory limit exceeded', 'output limit exceeded', 'runtime error', 'compile error', 'internal error']);

  function classify(text) {
    const first = (text || '').trim().split('\n')[0].trim();
    const m = first.match(VERDICT_RE);
    return m ? m[1].toLowerCase() : null;
  }

  function readVerdict() {
    for (const el of document.querySelectorAll(RESULT_SELECTOR)) {
      const v = classify(el.innerText || el.textContent || '');
      if (v) return v;
    }
    // Fallback only when armed and not yet counted: look for a verdict word in the right side of the page.
    if (armed && !countedForArm) {
      try {
        const nodes = document.querySelectorAll('h3, h4, span, div');
        let checked = 0;
        for (const el of nodes) {
          if (++checked > 5000) break;
          if (el.childElementCount > 2) continue;
          const txt = (el.textContent || '').trim();
          if (txt.length > 28 || txt.length < 5) continue;
          if (!/^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error|Pending|Judging|Started|Queued|Internal Error)$/i.test(txt)) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.left < window.innerWidth * 0.42) continue;
          return classify(txt);
        }
      } catch (e) {}
    }
    return null;
  }

  function countResult(result, id) {
    const now = Date.now();
    if (id && countedIds.has(id)) return;
    if (now - lastCountAt < 2500) return;
    lastCountAt = now;
    countedForArm = true;
    armed = false;
    if (id) {
      countedIds.add(id);
      if (countedIds.size > 100) countedIds.delete(countedIds.values().next().value);
    }
    if (result === 'accepted') setVotes((state.votes || 0) + 1, true);
    else setCongressVotes((state.congressVotes || 0) + 1);
    showToast(result);

    try {
      chrome.runtime.sendMessage(
        { type: 'ADD_RESULT', result, submissionId: id || null, slug: getSlug(), at: now },
        (res) => {
          try {
            if (chrome.runtime.lastError) return;
            if (res && typeof res.votes === 'number') setVotes(res.votes, false);
            if (res && typeof res.congressVotes === 'number') setCongressVotes(res.congressVotes);
          } catch (e) {}
        }
      );
    } catch (e) {}
  }

  function evaluateVerdict() {
    if (!armed) return;
    const verdict = readVerdict();
    if (!verdict) return;
    if (verdict === 'pending' || verdict === 'judging' || verdict === 'started' || verdict === 'queued') {
      sawPending = true;
      return;
    }
    if (verdict === 'accepted') {
      if (countedForArm) return;
      if (baselineAccepted && !sawPending) return;
      if (Date.now() - armedAt < 350) return;
      countResult('accepted', null);
    } else if (FAILED_VERDICTS.has(verdict)) {
      if (baselineFailed && !sawPending) return;
      countResult('failed', null);
    } else {
      armed = false;
    }
  }

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; evaluateVerdict(); }, 260);
  });

  // ---------- Wire up ----------
  function loadStorage() {
    try {
      chrome.storage.local.get(DEFAULTS, (data) => {
        try {
          if (chrome.runtime.lastError) return;
          Object.assign(state, data || {});
          setVotes(state.votes || 0, false);
          setCongressVotes(state.congressVotes || 0);
          applyWidget();
        } catch (e) {}
      });
    } catch (e) {}
  }

  function wireStorage() {
    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;
        if (changes.votes) setVotes(changes.votes.newValue || 0, false);
        if (changes.congressVotes) setCongressVotes(changes.congressVotes.newValue || 0);
        if (changes.sound) state.sound = changes.sound.newValue !== false;
        if (changes.widget) { state.widget = changes.widget.newValue !== false; applyWidget(); }
      });
    } catch (e) {}
  }

  function wireDetection() {
    // Submit click detection.
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const btn = target ? target.closest('button, [role="button"], a') : null;
      if (!btn) return;
      const label = (btn.getAttribute('aria-label') || btn.innerText || btn.textContent || '').trim().toLowerCase();
      const isSubmit = btn.matches('[data-e2e-locator="console-submit-button"]') ||
        btn.matches('[data-e2e-locator="submit-button"]') ||
        /^(submit|submit solution|run and submit)$/i.test(label);
      if (isSubmit) armSubmission();
    }, true);

    // Keyboard shortcut for submit.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.shiftKey)) {
        // LeetCode uses Ctrl/Cmd+Enter to submit; Shift+Enter sometimes.
        const active = document.activeElement;
        if (active && (active.tagName === 'TEXTAREA' || active.getAttribute('role') === 'textbox')) {
          armSubmission();
        }
      }
    }, true);

    // Network messages from injected.js.
    window.addEventListener('message', (event) => {
      if (event.source !== window) return;
      const d = event.data;
      if (!d || d.__leet4modi !== true) return;
      if (d.type === 'PENDING') {
        lastPendingAt = Date.now();
        if (!armed) {
          armed = true;
          armedAt = Date.now();
          sawPending = true;
          baselineAccepted = false;
          baselineFailed = false;
          countedForArm = false;
        } else {
          sawPending = true;
        }
      } else if (d.type === 'ACCEPTED') {
        if (!armed) {
          if (Date.now() - lastPendingAt > 30000) return;
          armed = true;
          armedAt = Date.now();
          sawPending = true;
          baselineAccepted = false;
          baselineFailed = false;
          countedForArm = false;
        }
        countResult('accepted', d.id || null);
      } else if (d.type === 'FAILED') {
        if (!armed) {
          if (Date.now() - lastPendingAt > 30000) return;
          armed = true;
          armedAt = Date.now();
          sawPending = true;
          baselineAccepted = false;
          baselineFailed = false;
          countedForArm = false;
        }
        countResult('failed', d.id || null);
      }
    });

    try {
      observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
    } catch (e) {}

    // Auto-disarm after 2 minutes.
    setInterval(() => {
      if (armed && Date.now() - armedAt > 120000) armed = false;
    }, 5000);
  }

  function init() {
    try { buildUI(); } catch (e) {}
    loadStorage();
    wireStorage();
    wireDetection();
    document.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
