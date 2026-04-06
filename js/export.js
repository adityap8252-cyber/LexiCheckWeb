function copyPlain() {
  navigator.clipboard.writeText(document.getElementById('editor').value)
    .then(() => showToast('Copied', 'success'));
}

function copyFixed() {
  let t = document.getElementById('editor').value;

  errors.forEach(e => {
    if (e.suggestions[0] && e.suggestions[0] !== '(no suggestions)') {
      const re = new RegExp('\\b' + e.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
      t = t.replace(re, e.suggestions[0]);
    }
  });

  navigator.clipboard.writeText(t)
    .then(() => showToast('Fixed text copied', 'success'));
}

function exportTxt() {
  dl('lexicheck-result.txt', document.getElementById('editor').value);
}

function exportJson() {
  dl(
    'lexicheck-result.json',
    JSON.stringify({
      text: lastText,
      timestamp: new Date().toISOString(),
      errors,
      ignoredWords: [...ignoredWords],
      fixedCount
    }, null, 2),
    'application/json'
  );
}

function exportCsv() {
  const rows = [['Word', 'Suggestion 1', 'Suggestion 2', 'Suggestion 3', 'Status']];
  errors.forEach(e => rows.push([
    e.word,
    e.suggestions[0] || '',
    e.suggestions[1] || '',
    e.suggestions[2] || '',
    ignoredWords.has(e.word.toLowerCase()) ? 'ignored' : 'pending'
  ]));

  dl('lexicheck-result.csv', rows.map(r => r.join(',')).join('\n'), 'text/csv');
}

function exportHtml() {
  const c = document.getElementById('output-content').innerHTML;

  dl(
    'lexicheck-report.html',
    `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>LexiCheck Report</title>
<style>
body{font-family:sans-serif;padding:2rem;max-width:800px;margin:0 auto}
.misspelled{color:#e24b4a;border-bottom:2px solid #e24b4a}
</style>
</head>
<body>
<h1>LexiCheck Report</h1>
<p>${new Date().toLocaleString()}</p>
<hr>
${c}
</body>
</html>`,
    'text/html'
  );
}

function dl(name, content, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  showToast('Exported: ' + name, 'success');
}