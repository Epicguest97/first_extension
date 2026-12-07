'use strict';

const DEFAULTS = { votes: 0, congressVotes: 0, sound: true, widget: true, history: [], lastAcceptedAt: 0, lastResultAt: 0, recentIds: [] };

function fmt(n) { return n > 999 ? Math.floor(n / 1000) + 'k' : String(n); }

async function setBadge(votes, congressVotes) {
  const total = votes + congressVotes;
  try {
    await chrome.action.setBadgeBackgroundColor({ color: '#FF9933' });
    if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#14100a' });
    await chrome.action.setBadgeText({ text: total > 0 ? fmt(total) : '' });
    await chrome.action.setTitle({ title: `Leet4Modi — ${votes} Modi, ${congressVotes} Congress` });
  } catch (e) {}
}

async function refreshBadge() {
  const data = await chrome.storage.local.get({ votes: 0, congressVotes: 0 });
  await setBadge(data.votes || 0, data.congressVotes || 0);
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.votes || changes.congressVotes) refreshBadge();
});

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(Object.keys(DEFAULTS));
  const patch = {};
  for (const key of Object.keys(DEFAULTS)) {
    if (existing[key] === undefined) patch[key] = DEFAULTS[key];
  }
  if (Object.keys(patch).length) await chrome.storage.local.set(patch);
  await refreshBadge();
});

chrome.runtime.onStartup.addListener(refreshBadge);

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  if (msg.type === 'ADD_RESULT' && (msg.result === 'accepted' || msg.result === 'failed')) {
    (async () => {
      try {
        const data = await chrome.storage.local.get({ votes: 0, congressVotes: 0, history: [], recentIds: [] });
        const ids = Array.isArray(data.recentIds) ? data.recentIds : [];
        if (msg.submissionId && ids.includes(msg.submissionId)) {
          sendResponse({ votes: data.votes || 0, congressVotes: data.congressVotes || 0, duplicate: true });
          return;
        }
        const isAccepted = msg.result === 'accepted';
        const votes = (data.votes || 0) + (isAccepted ? 1 : 0);
        const congressVotes = (data.congressVotes || 0) + (isAccepted ? 0 : 1);
        const history = [{ slug: msg.slug || 'problem', at: msg.at || Date.now(), party: isAccepted ? 'modi' : 'congress' }, ...(data.history || [])].slice(0, 20);
        const nextIds = msg.submissionId ? [...ids, msg.submissionId].slice(-120) : ids;
        const update = { votes, congressVotes, history, lastResultAt: Date.now(), recentIds: nextIds };
        if (isAccepted) update.lastAcceptedAt = Date.now();
        await chrome.storage.local.set(update);
        sendResponse({ votes, congressVotes });
      } catch (e) {
        sendResponse({ error: String(e) });
      }
    })();
    return true;
  }

  if (msg.type === 'RESET') {
    (async () => {
      try {
        await chrome.storage.local.set({ votes: 0, congressVotes: 0, history: [], lastAcceptedAt: 0, lastResultAt: 0, recentIds: [] });
        await setBadge(0, 0);
        sendResponse({ votes: 0 });
      } catch (e) {
        sendResponse({ error: String(e) });
      }
    })();
    return true;
  }

  return false;
});

// Initial badge on load.
refreshBadge().catch(() => {});
