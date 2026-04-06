function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function checkSpelling() {
  if (!dictionary) { showToast('Dictionary still loading, please wait…', 'error'); return; }

  const text = document.getElementById('editor').value.trim();
  if (!text) { showToast('Please enter some text first', 'error'); return; }

  document.getElementById('check-btn').disabled = true;
  document.getElementById('loading-bar').classList.add('active');
  setStatus('thinking', 'Tokenising and checking…');

  ignoredWords = new Set();
  fixedCount = 0;
  procStart = performance.now();
  lastText = text;

  setTimeout(() => {
    try {
      const tokens = text.match(/[a-zA-Z']+/g) || [];
      const checked = new Set();
      errors = [];

      tokens.forEach(word => {
        const clean = word.replace(/^'+|'+$/g, '');
        const key = clean.toLowerCase();

        if (clean.length < 2 || checked.has(key)) return;
        checked.add(key);

        if (!dictionary.check(clean) && !dictionary.check(key)) {
          const rawSugs = dictionary.suggest(clean);

          const suggestions = rawSugs
            .map(s => ({ word: s, dist: levenshtein(key, s.toLowerCase()) }))
            .sort((a, b) => a.dist - b.dist)
            .slice(0, 5)
            .map(s => s.word);

          errors.push({
            word: clean,
            suggestions: suggestions.length ? suggestions : ['(no suggestions)'],
            original: word
          });
        }
      });

      const elapsed = ((performance.now() - procStart) / 1000).toFixed(3);
      document.getElementById('proc-time').textContent = elapsed + 's';

      renderOutput(text, errors);
      renderSidePanel(text, errors, elapsed);
      addToHistory(text, errors, elapsed);

      sessionCount++;
      document.getElementById('session-count').textContent = sessionCount;

      setStatus('ready', `Done — ${errors.length} error${errors.length !== 1 ? 's' : ''} · ${elapsed}s`);

      showToast(
        errors.length === 0 ? 'No spelling errors found!' : `Found ${errors.length} error${errors.length !== 1 ? 's' : ''}`,
        errors.length === 0 ? 'success' : 'info'
      );

    } catch (e) {
      setStatus('error', 'Check failed: ' + e.message);
      showToast('Error: ' + e.message, 'error');
    } finally {
      document.getElementById('check-btn').disabled = false;
      document.getElementById('loading-bar').classList.remove('active');
    }
  }, 20);
}