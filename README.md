# LexiCheckWeb
LexiCheck — Professional Spell Checker
LexiCheck is a browser-based, enterprise-grade spell checker powered by the Hunspell engine — the same engine used by Firefox, LibreOffice, and macOS. It runs entirely client-side with no server, no API key, and no data transmission of any kind.

Features

Hunspell-powered — Uses the en-US dictionary with 140,000 indexed words via the Typo.js library
Levenshtein distance ranking — Suggestions are ranked by edit distance for maximum relevance, returning up to 5 candidates per misspelled word
Annotated output — Misspelled words are highlighted inline with a clickable popup showing ranked suggestions
Fix & Ignore controls — Apply the top suggestion to a single word, fix all errors at once, or ignore individual/all words
Accuracy scoring — Visual ring chart with percentage score, plus word count, error count, corrected, and ignored stats
NLP metrics panel — Shows unique token count, average word length, sentence count, error rate, and processing time
Session history — Stores the last 10 checks with error count, timestamp, and elapsed time; click any entry to reload it
Export options — Download results as .txt, .json, .csv, or a formatted .html report
Copy utilities — Copy the original plain text or the auto-corrected version to clipboard
Fully offline — Once the dictionary is loaded, no internet connection is required


Project Structure
lexicheck/
├── index.html          # Main HTML shell, layout, and hero section
├── css/
│   └── style.css       # All styling, theming, and CSS variables
└── js/
    ├── app.js          # Global state, sample texts, initialisation
    ├── dictionary.js   # Loads Hunspell .aff/.dic files and builds the Typo.js instance
    ├── spellcheck.js   # Tokenisation, spell checking, Levenshtein ranking logic
    ├── history.js      # Session history storage and rendering
    └── export.js       # Copy, download (.txt / .json / .csv / .html) functions

Note: A js/ui.js file is also referenced in index.html — this should contain rendering functions such as renderOutput, renderSidePanel, setStatus, showToast, updateWordCount, switchTab, fixAll, ignoreAll, clearAll, and loadSample.


Getting Started
Because the app fetches dictionary files from a CDN on first load, it requires an internet connection during initialisation. After that, it operates fully offline.
Run locally:

Clone or download the repository
Serve the project from a local web server (required — opening index.html directly via file:// will block the CDN fetch due to browser CORS policy)

bash# Using Python
python -m http.server 5500

# Using Node.js (npx)
npx serve .

Open http://localhost:5500 in your browser
Wait for the dictionary to finish loading (progress bar on the splash screen)
Type or paste text and press Check spelling or Ctrl + Enter


How It Works

Dictionary loading — On startup, dictionary.js fetches the en_US.aff and en_US.dic files from the jsDelivr CDN and constructs a Typo instance in memory
Tokenisation — Input text is split into word tokens using the regex /[a-zA-Z']+/g; tokens shorter than 2 characters and previously checked words are skipped
Spell checking — Each unique token is checked against the Hunspell dictionary via Typo.check(); failures are passed to Typo.suggest() for candidates
Ranking — Raw suggestions are scored by Levenshtein edit distance against the lowercased input token, sorted ascending, and trimmed to the top 5
Rendering — Errors are highlighted in the annotated output panel; the sidebar shows the error list, NLP stats, and accuracy ring


Dependencies
DependencyVersionPurposeTypo.js1.2.2Hunspell dictionary engine (browser port)DM Serif Display—Display / heading typefaceDM Mono—Monospace typeface for metrics and codeInstrument Sans—Body and UI typeface
All dependencies are loaded via CDN. No npm install or build step is required.

Browser Support
Works in all modern browsers that support ES6+ and the Fetch API: Chrome, Firefox, Edge, Safari. Internet Explorer is not supported.

License
MIT — free to use, modify, and distribute.
