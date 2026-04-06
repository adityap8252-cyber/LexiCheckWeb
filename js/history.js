function addToHistory(text, errs, elapsed) {
  history.unshift({
    text: text.slice(0, 80) + (text.length > 80 ? '…' : ''),
    fullText: text,
    errors: errs,
    elapsed: elapsed,
    time: new Date().toLocaleTimeString()
  });

  if (history.length > 10) history.pop();

  const list = document.getElementById('history-list');
  list.innerHTML = history.map((h, i) => `
    <div class="history-item" onclick="loadHistory(${i})">
      <div class="history-item-text">${escH(h.text)}</div>
      <div class="history-meta">
        <span class="history-badge ${h.errors.length === 0 ? 'hb-green' : 'hb-red'}">
          ${h.errors.length === 0 ? 'Clean' : h.errors.length + ' errors'}
        </span>
        <span class="history-badge" style="background:var(--surface3);color:var(--text3)">${h.time}</span>
        <span class="history-badge" style="background:var(--surface3);color:var(--text3)">${h.elapsed}s</span>
      </div>
    </div>
  `).join('');
}

function loadHistory(i) {
  const h = history[i];
  document.getElementById('editor').value = h.fullText;
  updateWordCount();

  errors = h.errors;
  ignoredWords = new Set();
  fixedCount = 0;

  renderOutput(h.fullText, h.errors);
  renderSidePanel(h.fullText, h.errors, h.elapsed);

  showToast('Loaded from history', 'info');
}