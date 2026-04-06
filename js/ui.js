function renderOutput(text, errs) {
  const panel = document.getElementById('output-panel');
  const content = document.getElementById('output-content');
  panel.style.display = 'block';
  panel.classList.add('fade-in');

  if (errs.length === 0) {
    content.innerHTML = `
      <div style="padding:18px 20px;color:var(--green);font-size:14px;display:flex;align-items:center;gap:8px">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.5"/>
          <path d="M5 8l2 2 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Perfect! No spelling errors detected.
      </div>`;
    return;
  }

  const errMap = {};
  errs.forEach(e => { errMap[e.word.toLowerCase()] = e; });

  const parts = text.split(/(\s+)/);
  let html = '';

  parts.forEach(part => {
    if (/^\s+$/.test(part)) {
      html += part.replace(/\n/g, '<br>');
      return;
    }

    const clean = part.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, '').replace(/^'+|'+$/g, '');
    const key = clean.toLowerCase();
    const err = errMap[key];

    if (err && !ignoredWords.has(key)) {
      const sugsHtml = err.suggestions
        .filter(s => s !== '(no suggestions)')
        .map((s, i) => `
          <div class="sug-item" onclick="applyFix('${esc(err.word)}','${esc(s)}')">
            <span class="sug-rank">${i + 1}</span>
            <span class="sug-word">${escH(s)}</span>
          </div>`).join('')
        || `<div style="font-size:12px;color:var(--text3);padding:6px 8px">No suggestions found</div>`;

      html += `
        <span class="misspelled" onclick="togglePopup(this)">
          ${escH(clean)}
          <div class="popup">
            <div class="popup-header">Suggestions</div>
            ${sugsHtml}
            <div class="popup-actions">
              <button class="popup-btn" onclick="ignoreSingleWord('${esc(key)}',this.closest('.misspelled'))">Ignore</button>
              ${err.suggestions[0] && err.suggestions[0] !== '(no suggestions)' ?
          `<button class="popup-btn" onclick="applyFix('${esc(err.word)}','${esc(err.suggestions[0])}')" style="color:var(--accent)">Auto-fix</button>`
          : ''}
            </div>
          </div>
        </span>`;
    } else {
      html += escH(part);
    }
  });

  content.innerHTML = `<div style="padding:18px 20px;font-size:15px;line-height:1.9">${html}</div>`;
}

function renderSidePanel(text, errs, elapsed) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const ec = errs.filter(e => !ignoredWords.has(e.word.toLowerCase())).length;
  const acc = wc > 0 ? Math.round(((wc - ec) / wc) * 100) : 100;

  document.getElementById('accuracy-panel').style.display = 'block';
  document.getElementById('s-words').textContent = wc;
  document.getElementById('s-errors').textContent = ec;
  document.getElementById('s-fixed').textContent = fixedCount;
  document.getElementById('s-ignored').textContent = ignoredWords.size;

  const ring = document.getElementById('ring-fill');
  ring.style.strokeDashoffset = 283 - (acc / 100) * 283;
  ring.className = 'ring-fill' + (acc >= 90 ? '' : acc >= 70 ? ' warn' : ' bad');

  document.getElementById('ring-pct').textContent = acc + '%';
  document.getElementById('accuracy-label').textContent =
    acc === 100 ? 'Perfect accuracy' :
      acc >= 90 ? 'High accuracy' :
        acc >= 70 ? 'Moderate accuracy' : 'Needs improvement';

  const unique = new Set(words.map(w => w.toLowerCase().replace(/[^a-z']/g, ''))).size;
  const avgLen = words.reduce((s, w) => s + w.replace(/[^a-z]/gi, '').length, 0) / (wc || 1);
  const sents = (text.match(/[.!?]+/g) || []).length || 1;

  document.getElementById('nlp-tokens').textContent = unique;
  document.getElementById('nlp-avglen').textContent = avgLen.toFixed(1) + ' chars';
  document.getElementById('nlp-sents').textContent = sents;
  document.getElementById('nlp-errrate').textContent = wc > 0 ? ((ec / wc) * 100).toFixed(1) + '%' : '0%';
  document.getElementById('nlp-proctime').textContent = elapsed + 's';

  renderErrorList();
}

function renderErrorList() {
  const list = document.getElementById('error-list');
  const active = errors.filter(e => !ignoredWords.has(e.word.toLowerCase()));

  document.getElementById('err-count-badge').textContent = active.length;

  if (!active.length) {
    list.innerHTML = '<div style="font-size:12px;color:var(--text3);padding:4px 0">All errors resolved.</div>';
    return;
  }

  list.innerHTML = active.map(e => `
    <div class="error-row">
      <span class="error-word">${escH(e.word)}</span>
      <span style="color:var(--text3)">→</span>
      <div class="error-sugs">
        ${e.suggestions.filter(s => s !== '(no suggestions)').map((s, i) => `
          <span class="sug-chip ${i === 0 ? 'best' : ''}" onclick="applyFix('${esc(e.word)}','${esc(s)}')">${escH(s)}</span>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function togglePopup(el) {
  document.querySelectorAll('.misspelled.open').forEach(e => {
    if (e !== el) e.classList.remove('open');
  });
  el.classList.toggle('open');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.misspelled')) {
    document.querySelectorAll('.misspelled.open').forEach(e => e.classList.remove('open'));
  }
});

function applyFix(original, replacement) {
  const ed = document.getElementById('editor');
  const re = new RegExp('\\b' + original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');

  ed.value = ed.value.replace(re, m => {
    if (m[0] === m[0].toUpperCase()) {
      return replacement.charAt(0).toUpperCase() + replacement.slice(1);
    } else {
      return replacement.charAt(0).toLowerCase() + replacement.slice(1);
    }
  });

  fixedCount++;
  document.getElementById('s-fixed').textContent = fixedCount;
  showToast(`"${original}" → "${replacement}"`, 'success');
  checkSpelling();
}

function ignoreSingleWord(word, el) {
  ignoredWords.add(word);

  if (el) {
    el.style.cssText = 'text-decoration:none;background:transparent;color:inherit;cursor:default;border-bottom:none';
  }

  document.getElementById('s-ignored').textContent = ignoredWords.size;
  renderErrorList();
  showToast(`"${word}" ignored`, 'info');
}

function fixAll() {
  if (!errors.length) { showToast('No errors to fix', 'info'); return; }

  let text = document.getElementById('editor').value;

  errors.filter(e => e.suggestions[0] && e.suggestions[0] !== '(no suggestions)').forEach(e => {
    const re = new RegExp('\\b' + e.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
    text = text.replace(re, m => {
      const r = e.suggestions[0];
      if (m[0] === m[0].toUpperCase()) {
        return r.charAt(0).toUpperCase() + r.slice(1);
      } else {
        return r.charAt(0).toLowerCase() + r.slice(1);
      }
    });
    fixedCount++;
  });

  document.getElementById('editor').value = text;
  showToast(`Fixed ${errors.length} errors`, 'success');
  checkSpelling();
}

function ignoreAll() {
  errors.forEach(e => ignoredWords.add(e.word.toLowerCase()));
  document.getElementById('s-ignored').textContent = ignoredWords.size;
  renderErrorList();
  renderOutput(lastText, errors);
  showToast('All errors ignored', 'info');
}

function clearAll() {
  document.getElementById('editor').value = '';
  document.getElementById('output-panel').style.display = 'none';
  document.getElementById('accuracy-panel').style.display = 'none';

  errors = [];
  ignoredWords = new Set();
  fixedCount = 0;
  lastText = '';

  setStatus('ready', 'Ready');

  document.getElementById('word-count').textContent = '0 words · 0 chars';
  document.getElementById('proc-time').textContent = '';
  document.getElementById('error-list').innerHTML =
    '<span style="font-size:12px;color:var(--text3)">Run a check to see errors here.</span>';
  document.getElementById('err-count-badge').textContent = '0';

  showToast('Cleared', 'info');
}

function loadSample() {
  document.getElementById('editor').value = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
  updateWordCount();
  showToast('Sample text loaded', 'info');
}

function updateWordCount() {
  const txt = document.getElementById('editor').value;
  const w = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  document.getElementById('word-count').textContent = `${w} words · ${txt.length} chars`;
}

function setStatus(state, msg) {
  document.getElementById('status-dot').className = 'status-dot ' + state;
  document.getElementById('status-text').textContent = msg;
}

function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type;

  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => t.classList.remove('show'), 3000);
}

function switchTab(id, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

  el.classList.add('active');
  document.getElementById('tab-' + id).classList.add('active');
}

function esc(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function escH(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}