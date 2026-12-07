# Leet4Modi

A comedic Chrome extension for LeetCode. An **Accepted** solution adds +1 to Modi ji's tally and shows **"app ache nagrik hai"**; a failed submission adds +1 to Congress's tally and shows **"aap dimagi naxal hai"**.

This is a joke. It is not affiliated with LeetCode, the Election Commission of India, any political party, or any government body. No real votes are cast or counted. The extension only activates on leetcode.com.

## Install (unpacked)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this folder.
4. Open a LeetCode problem and submit a solution. Accepted submissions count for Modi ji; terminal failed verdicts count for Congress. Pending and judging states do not count.

Requires Chrome 111+ (for `world: "MAIN"` content scripts).

## Files

- `manifest.json` — MV3 manifest.
- `injected.js` — runs in the page's main world and watches network responses for accepted and failed verdicts.
- `content.js` — renders the toast + floating tally and arms submission detection.
- `background.js` — keeps the toolbar badge and tally in sync.
- `popup.html/css/js` — toolbar popup with tally, ledger, and settings.

## Detection

Detection uses two independent signals:

1. Network hook: intercepts `fetch`/`XHR` responses for LeetCode's submission check endpoint (`/submissions/detail/<id>/check/`) and identifies accepted, pending, and terminal failed verdicts.
2. DOM observer: watches the result panel for a terminal verdict after a submit.

A 2.5s cooldown plus submission-id dedup prevents double counting. Historical/already-accepted submissions are ignored unless a real submit just happened.

## Privacy

Everything stays in your browser (`chrome.storage.local`). No data is sent anywhere.
