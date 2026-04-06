let dictionary = null;

async function loadDictionary() {
  const setLoad = (msg, pct) => {
    document.getElementById('load-msg').textContent = msg;
    document.getElementById('load-fill').style.width = pct + '%';
  };

  try {
    setLoad('Fetching dictionary files…', 10);

    const BASE = 'https://cdn.jsdelivr.net/npm/typo-js@1.2.2/dictionaries/en_US/';
    const [affData, dicData] = await Promise.all([
      fetch(BASE + 'en_US.aff').then(r => { setLoad('Loading affix rules…', 40); return r.text(); }),
      fetch(BASE + 'en_US.dic').then(r => { setLoad('Loading word list…', 75); return r.text(); }),
    ]);

    setLoad('Building dictionary index…', 90);
    await new Promise(r => setTimeout(r, 50));

    dictionary = new Typo('en_US', affData, dicData, { platform: 'any' });

    setLoad('Ready!', 100);
    await new Promise(r => setTimeout(r, 400));

    const screen = document.getElementById('loading-screen');
    screen.classList.add('hidden');
    setTimeout(() => screen.remove(), 600);

    setStatus('ready', 'Dictionary loaded — 140,000 words (en-US Hunspell)');

  } catch (e) {
    document.getElementById('load-msg').textContent = 'Failed to load dictionary — check internet connection';
    console.error(e);
  }
}

loadDictionary();