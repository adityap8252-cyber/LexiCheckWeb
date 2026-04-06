let errors = [];
let ignoredWords = new Set();
let fixedCount = 0;

let sessionCount = 0;
let history = [];
let lastText = '';
let procStart = 0;

const SAMPLES = [
  "Ths documnet contians sevral speling erors that ned imeediate corection by the edittor.",
  "The quik brwon fox jumpd ovr the layz dog whiel carring importnt mesages.",
  "Profesional writng requirs carefull attenshun to speling, grammer, and puntuashun.",
  "Recieve, beleive, and acheive are comonly misspeled wrods in the Enlgish langauge."
];

updateWordCount();