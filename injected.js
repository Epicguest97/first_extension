(() => {
  'use strict';
  if (window.__leet4modiInjected) return;
  window.__leet4modiInjected = true;

  const MAX_BYTES = 1_500_000;
  const seenIds = new Set();
  let lastPostAt = 0;

  function interesting(url) {
    return /\/submissions?\/detail|\/check(\/|$)|\/submit(\/|$)|\/graphql(\/|$)|\/judge/i.test(String(url || ''));
  }

  function shouldInspect(url, body) {
    url = String(url || '');
    if (!interesting(url)) return false;
    if (/\/graphql\/?/i.test(url)) {
      const b = String(body || '');
      if (/submissionList|submissionDetails|questionSubmissionList/i.test(b)) return false;
      if (!/submit|check|judge|submission/i.test(b)) return false;
    }
    return true;
  }

  function post(type, id) {
    const now = Date.now();
    if (type !== 'PENDING') {
      if (id && seenIds.has(id)) return;
      if (now - lastPostAt < 1200) return;
      lastPostAt = now;
      if (id) seenIds.add(id);
    }
    try {
      window.postMessage({ __leet4modi: true, type, id: id || null }, window.location.origin);
    } catch (e) {}
  }

  function pickId(obj, url) {
    if (obj && typeof obj === 'object') {
      const v = obj.submission_id ?? obj.submissionId ?? obj.sub_id ?? obj.id;
      if (typeof v === 'string' && /^\d{4,}$/.test(v)) return v;
      if (typeof v === 'number' && v > 0) return String(v);
    }
    const m = String(url || '').match(/\/submissions\/detail\/(\d+)/);
    return m ? m[1] : null;
  }

  function inspect(url, text) {
    if (!text || text.length > MAX_BYTES || !interesting(url)) return;
    if (!/accepted|pending|judging|wrong answer|time limit exceeded|memory limit exceeded|output limit exceeded|runtime error|compile error|internal error|status_code/i.test(text)) return;
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return; }

    const accepted = [];
    const failed = [];
    const pending = [];
    const walk = (node, depth) => {
      if (!node || depth > 9) return;
      if (Array.isArray(node)) {
        for (const item of node) walk(item, depth + 1);
        return;
      }
      if (typeof node !== 'object') return;
      const msg = node.status_msg ?? node.statusMsg ?? (typeof node.status === 'string' ? node.status : undefined);
      const code = node.status_code ?? node.statusCode;
      const statusCode = Number(code);
      if (typeof msg === 'string' && /^accepted$/i.test(msg.trim())) accepted.push(node);
      else if (statusCode === 10) accepted.push(node);
      else if (typeof msg === 'string' && /^(pending|judging|started|queued)$/i.test(msg.trim())) pending.push(node);
      else if (typeof node.state === 'string' && /^PENDING$/i.test(node.state)) pending.push(node);
      else if ((typeof msg === 'string' && /^(wrong answer|time limit exceeded|memory limit exceeded|output limit exceeded|runtime error|compile error|internal error)$/i.test(msg.trim())) ||
        [11, 12, 13, 14, 15, 20].includes(statusCode)) failed.push(node);
      for (const k in node) {
        if (k === 'code' || k === 'stdout' || k === 'expected_output' || k === 'last_testcase' || k === 'testcase' || k === 'stdin' || k === 'expectedOutput') continue;
        walk(node[k], depth + 1);
      }
    };
    walk(parsed, 0);

    if (pending.length) post('PENDING');
    if (accepted.length) post('ACCEPTED', pickId(accepted[0], url));
    else if (failed.length) post('FAILED', pickId(failed[0], url));
  }

  // Patch fetch.
  const origFetch = window.fetch;
  if (typeof origFetch === 'function') {
    window.fetch = function (...args) {
      const p = origFetch.apply(this, args);
      try {
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        const body = (args[1] && typeof args[1].body === 'string') ? args[1].body : '';
        if (shouldInspect(url, body)) {
          p.then((res) => {
            try {
              const ct = (res.headers && typeof res.headers.get === 'function') ? (res.headers.get('content-type') || '') : '';
              if (!/json|text\/plain|javascript/i.test(ct)) return;
              res.clone().text().then((t) => inspect(url, t)).catch(() => {});
            } catch (e) {}
          }, () => {});
        }
      } catch (e) {}
      return p;
    };
  }

  // Patch XMLHttpRequest.
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    try { this.__leet4modiUrl = url; } catch (e) {}
    return origOpen.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    try { this.__leet4modiBody = (typeof args[0] === 'string') ? args[0] : ''; } catch (e) {}
    this.addEventListener('load', () => {
      try {
        const url = this.__leet4modiUrl;
        const body = this.__leet4modiBody || '';
        if (!shouldInspect(url, body)) return;
        if (this.responseType === '' || this.responseType === 'text') {
          inspect(url, this.responseText);
        } else if (this.responseType === 'json' && this.response) {
          try { inspect(url, JSON.stringify(this.response)); } catch (e) {}
        }
      } catch (e) {}
    });
    return origSend.apply(this, args);
  };

  // Patch axios-style? covered by fetch/xhr.
})();
