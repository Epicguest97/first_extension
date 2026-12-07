'use strict';

const DEFAULTS = { votes: 0, congressVotes: 0, sound: true, widget: true, history: [], lastAcceptedAt: 0 };
const nf = new Intl.NumberFormat('en-IN');

let state = { ...DEFAULTS };
let resetArmed = false;
let resetTimer = null;
let previewTimer = null;

const $ = (id) => document.getElementById(id);

function pretty(slug) {
  return String(slug || 'problem')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const s = Math.floor(diff / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function renderHistory() {
  const list = $('history');
  if (!list) return;
  list.innerHTML = '';
  const history = Array.isArray(state.history) ? state.history : [];
  if (!history.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No submissions counted yet.';
    list.appendChild(li);
    return;
  }
  for (const item of history) {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    const party = item.party === 'congress' ? 'congress' : 'modi';
    dot.className = `dot ${party}`;
    const meta = document.createElement('div');
    meta.className = 'meta';
    const b = document.createElement('b');
    b.textContent = pretty(item.slug);
    const small = document.createElement('small');
    small.textContent = timeAgo(item.at);
    meta.appendChild(b);
    meta.appendChild(small);
    const plus = document.createElement('span');
    plus.className = `plus ${party}`;
    plus.textContent = party === 'congress' ? 'Congress +1' : 'Modi +1';
    li.appendChild(dot);
    li.appendChild(meta);
    li.appendChild(plus);
    list.appendChild(li);
  }
}

function render() {
  $('votes').textContent = nf.format(state.votes || 0);
  $('congressVotes').textContent = nf.format(state.congressVotes || 0);
  $('count-label').textContent = `${nf.format((state.votes || 0) + (state.congressVotes || 0))} votes`;
  const sound = $('sound');
  const widget = $('widget');
  if (sound) sound.checked = state.sound !== false;
  if (widget) widget.checked = state.widget !== false;

  const last = $('last');
  if (last) {
    const latest = Array.isArray(state.history) ? state.history[0] : null;
    if (latest) {
      const party = latest.party === 'congress' ? 'Congress' : 'Modi ji';
      last.textContent = `Last vote for ${party} ${timeAgo(latest.at)} · ${pretty(latest.slug)}`;
    } else {
      last.textContent = 'Accepted adds to Modi ji; failed submissions add to Congress.';
    }
  }

  renderHistory();

  const previewTotal = document.querySelector('[data-votes]');
  if (previewTotal) previewTotal.textContent = nf.format(state.votes || 0);
  const previewCongressTotal = document.querySelector('[data-congress-votes]');
  if (previewCongressTotal) previewCongressTotal.textContent = nf.format(state.congressVotes || 0);
}

function loadState() {
  try {
    chrome.storage.local.get(['votes', 'congressVotes', 'sound', 'widget', 'history', 'lastAcceptedAt'], (data) => {
      if (chrome.runtime.lastError) { console.error(chrome.runtime.lastError); return; }
      state = Object.assign({}, DEFAULTS, data || {});
      render();
    });
  } catch (e) { console.error(e); }
}

function wireStorage() {
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.votes) state.votes = changes.votes.newValue;
      if (changes.congressVotes) state.congressVotes = changes.congressVotes.newValue;
      if (changes.sound) state.sound = changes.sound.newValue;
      if (changes.widget) state.widget = changes.widget.newValue;
      if (changes.history) state.history = changes.history.newValue;
      if (changes.lastAcceptedAt) state.lastAcceptedAt = changes.lastAcceptedAt.newValue;
      render();
    });
  } catch (e) {}
}

function disarmReset() {
  resetArmed = false;
  const btn = $('reset');
  if (btn) {
    btn.textContent = 'Reset tally';
    btn.classList.remove('danger');
  }
  if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
}

function wireActions() {
  const previewBtn = $('preview');
  if (previewBtn) {
    previewBtn.addEventListener('click', () => {
      const el = $('toastPreview');
      if (!el) return;
      el.classList.remove('is-on');
      void el.offsetWidth;
      el.classList.add('is-on');
      clearTimeout(previewTimer);
      previewTimer = setTimeout(() => el.classList.remove('is-on'), 2800);
    });
  }

  const resetBtn = $('reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'Click again to confirm';
        resetBtn.classList.add('danger');
        resetTimer = setTimeout(disarmReset, 3000);
        return;
      }
      clearTimeout(resetTimer);
      disarmReset();
      try {
        await chrome.runtime.sendMessage({ type: 'RESET' });
      } catch (e) {}
    });
  }

  const soundToggle = $('sound');
  if (soundToggle) {
    soundToggle.addEventListener('change', (e) => {
      try { chrome.storage.local.set({ sound: e.target.checked }); } catch (e) {}
    });
  }
  const widgetToggle = $('widget');
  if (widgetToggle) {
    widgetToggle.addEventListener('change', (e) => {
      try { chrome.storage.local.set({ widget: e.target.checked }); } catch (e) {}
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  wireStorage();
  wireActions();
});
