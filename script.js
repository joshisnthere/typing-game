// =====================================================
//  chromatype — script.js
//  ok so here's the whole deal, read top to bottom
//  and u'll get how everything connects
// =====================================================

// ---- word list — add/remove words here to change difficulty ----
// keepin it to common english words so the wpm feels legit

 WORDS = [
  // original common words
  "the","be","to","of","and","a","in","that","have","it",
  "for","not","on","with","he","as","you","do","at","this",
  "but","his","by","from","they","we","say","her","she","or",
  "an","will","my","one","all","would","there","their","what",
  "so","up","out","if","about","who","get","which","go","me",
  "when","make","can","like","time","no","just","him","know",
  "take","people","into","year","your","good","some","could",
  "them","see","other","than","then","now","look","only","come",
  "its","over","think","also","back","after","use","two","how",
  "our","work","first","well","way","even","new","want","because",
  "any","these","give","day","most","us","great","between","need",
  "large","often","hand","high","place","hold","turn","made",
  "here","did","boy","sound","help","much","before","line","right",
  "too","mean","old","any","same","tell","follow","came","show",
  "form","three","small","set","put","end","does","another","well",
  "large","big","up","go","where","ask","long","those","thing",
  "never","next","hard","open","seem","together","both","white",
  "children","began","walk","example","ease","paper","group","always",
  "music","those","both","mark","book","letter","until","mile",
  "river","car","feet","care","second","enough","plain","girl",
  "usual","young","ready","above","ever","red","list","though",
  "feel","talk","bird","soon","body","dog","family","direct",
  "pose","leave","song","measure","door","product","black","short",
  "numeral","class","wind","question","happen","complete","ship",
  "area","half","rock","order","fire","south","problem","piece",

  // 300 more — mix of common + slightly interesting words
  "able","accept","act","add","admit","afraid","age","ago",
  "agree","air","allow","almost","alone","along","already","although",
  "among","amount","animal","answer","around","attention","baby","ball",
  "band","bank","base","bear","beat","beautiful","became","become",
  "bed","been","behind","believe","below","best","better","bill",
  "bit","blood","blow","blue","board","boat","born","bottom",
  "bought","break","bring","broad","broke","broken","brought","build",
  "burn","busy","call","carry","catch","cause","century","certain",
  "chance","change","charge","check","choose","city","claim","clean",
  "clear","climb","close","cloud","cold","color","common","company",
  "continue","control","cost","count","country","court","cover","cross",
  "crowd","cut","dark","dead","deal","death","deep","describe",
  "despite","destroy","develop","die","different","difficult","draw","dream",
  "drive","drop","dry","during","early","earth","east","easy",
  "edge","effect","eight","either","else","enjoy","enter","entire",
  "equal","especially","event","every","exact","exist","expect","experience",
  "explain","eye","face","fact","fall","far","fast","father",
  "few","field","fight","fill","final","find","fine","fish",
  "five","flat","floor","flow","fly","food","force","four",
  "free","front","full","game","garden","gave","general","give",
  "glad","glass","gold","gone","green","grow","growth","guess",
  "gun","hair","half","hall","happy","heart","heat","heavy",
  "held","hill","hold","hole","home","hope","horse","hot",
  "hour","house","human","hundred","idea","image","important","include",
  "increase","inside","instead","interest","iron","island","job","join",
  "keep","kind","king","land","language","last","late","laugh",
  "law","lead","learn","left","less","level","life","light",
  "likely","live","local","loss","lost","loud","low","main",
  "major","man","many","map","matter","mind","miss","moment",
  "money","month","moon","more","morning","mother","move","name",
  "nation","natural","near","night","north","note","nothing","number",
  "object","off","once","open","page","part","past","path",
  "pay","peace","pick","plan","plant","play","point","poor",
  "power","press","price","produce","program","pull","push","quite",
  "raise","ran","reach","read","real","reason","rest","result",
  "return","rise","road","role","room","root","rule","run",
  "safe","save","scene","school","sea","send","sense","serve",
  "seven","side","simple","since","sing","size","skill","skin",
  "sky","sleep","slow","space","speak","speed","spend","stand",
  "start","stay","step","still","stop","store","story","strong",
  "study","such","sun","sure","surface","system","table","teach",
  "team","term","test","town","trade","travel","tree","try",
  "turn","type","unit","value","very","view","village","voice",
  "wait","warm","watch","water","west","while","wide","wild",
  "win","wish","within","without","word","world","write","wrong",
  "yard","yet","zone"
];

// ---- game config — change TIMER_DURATION here to set default ----
// 30 or 60 are the two modes, but tbh any number works
let TIMER_DURATION = 30;

// ---- how many words to pre-load into the arena ----
// more = less chance of running out, doesn't affect perf much
const WORD_COUNT = 80;

// =====================================================
// game state — all the stuff we track during a round
// =====================================================
let state = {
  words: [],          // array of word strings shown on screen
  wordIndex: 0,       // which word we're currently on
  letterIndex: 0,     // which letter within the current word
  typed: [],          // 2d array: typed[wordIdx][letterIdx] = 'correct'|'incorrect'
  input: '',          // current value of the hidden input
  timer: null,        // setInterval ref so we can clearInterval it
  timeLeft: TIMER_DURATION,
  started: false,     // has the user started typing yet?
  finished: false,
  correctLetters: 0,  // total correct keystrokes
  incorrectLetters: 0,
  correctWords: 0,    // full words finished with no errors
  startTime: null,    // Date.now() when first key pressed
};

// =====================================================
// dom refs — grab everything once upfront, not on every frame
// =====================================================
const wordsContainer = document.getElementById('words-container');
const hiddenInput     = document.getElementById('hidden-input');
const timerDisplay    = document.getElementById('timer-display');
const wpmDisplay      = document.getElementById('wpm-display');
const accDisplay      = document.getElementById('acc-display');
const typingArena     = document.getElementById('typing-arena');
const resultsOverlay  = document.getElementById('results-overlay');
const resultWpm       = document.getElementById('result-wpm');
const resultAcc       = document.getElementById('result-acc');
const resultCorrect   = document.getElementById('result-correct');
const resultWrong     = document.getElementById('result-wrong');
const restartBtn      = document.getElementById('restart-btn');
const hintText        = document.getElementById('hint-text');
const modeBtns        = document.querySelectorAll('.mode-btn');

// =====================================================
// generateWords — picks random words from our list
// shuffles so it doesn't feel repetitive
// =====================================================
function generateWords(count) {
  const pool = [...WORDS];
  const result = [];
  for (let i = 0; i < count; i++) {
    // just grab a random one, allow repeats after pool exhausted
    result.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return result;
}

// =====================================================
// renderWords — builds the actual DOM for all the words
// each word = div.word, each letter = span.letter
// we do this once at the start of each round
// =====================================================
function renderWords() {
  wordsContainer.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'words-wrap';
  wrap.id = 'words-wrap';

  state.words.forEach((word, wi) => {
    const wordEl = document.createElement('div');
    wordEl.className = 'word';
    wordEl.id = `word-${wi}`;

    word.split('').forEach((char, li) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.id = `letter-${wi}-${li}`;
      span.textContent = char;
      wordEl.appendChild(span);
    });

    wrap.appendChild(wordEl);
  });

  wordsContainer.appendChild(wrap);

  // put cursor on the very first letter
  setCursor(0, 0);
  markActiveWord(0);
}

// =====================================================
// setCursor — moves the blinking cursor to a specific letter
// clears old cursor class first so only one exists at a time
// =====================================================
function setCursor(wordIdx, letterIdx) {
  // nuke any existing cursor
  const old = document.querySelector('.letter.cursor');
  if (old) old.classList.remove('cursor');

  const letterEl = document.getElementById(`letter-${wordIdx}-${letterIdx}`);
  if (letterEl) letterEl.classList.add('cursor');
}

// =====================================================
// markActiveWord — adds .active class to current word
// drives the rainbow underline on the active word
// =====================================================
function markActiveWord(wordIdx) {
  const old = document.querySelector('.word.active');
  if (old) old.classList.remove('active');

  const wordEl = document.getElementById(`word-${wordIdx}`);
  if (wordEl) wordEl.classList.add('active');
}

// =====================================================
// scrollWords — keeps the current word roughly in view
// by nudging the words-wrap element upward
// we do 3 lines max visible so it feels like monkeytype
// =====================================================
function scrollWords() {
  const wrap = document.getElementById('words-wrap');
  const activeWord = document.getElementById(`word-${state.wordIndex}`);
  if (!activeWord || !wrap) return;

  const arenaTop   = wordsContainer.getBoundingClientRect().top;
  const wordTop    = activeWord.getBoundingClientRect().top;
  const lineHeight = activeWord.offsetHeight + 16; // 16 = gap in css

  // if the active word is on the 3rd visible line, shift up
  const rowOffset = wordTop - arenaTop;
  if (rowOffset > lineHeight * 1.6) {
    const currentTranslate = getTranslateY(wrap);
    wrap.style.transform = `translateY(${currentTranslate - lineHeight}px)`;
  }
}

// helper to read current translateY from a transform string
function getTranslateY(el) {
  const t = el.style.transform;
  if (!t) return 0;
  const match = t.match(/translateY\((-?\d+(?:\.\d+)?)px\)/);
  return match ? parseFloat(match[1]) : 0;
}

// =====================================================
// handleInput — called on every keydown in hidden input
// this is the hot path, runs on every single keystroke
// =====================================================
function handleInput(e) {
  if (state.finished) return;

  // start the timer on first actual character keypress
  if (!state.started && e.key.length === 1) {
    startTimer();
    state.started = true;
    hintText.style.opacity = '0';
  }

  // space = move to next word
  if (e.key === ' ') {
    e.preventDefault();
    advanceWord();
    return;
  }

  // backspace — delete last typed letter in current word
  if (e.key === 'Backspace') {
    e.preventDefault();
    handleBackspace();
    return;
  }

  // ignore non-character keys (shift, ctrl, etc.)
  if (e.key.length !== 1) return;

  const currentWord = state.words[state.wordIndex];
  const li          = state.letterIndex;

  // --- check if typed letter matches expected ---
  if (li < currentWord.length) {
    const expected = currentWord[li];
    const isCorrect = e.key === expected;

    // update letter appearance
    const letterEl = document.getElementById(`letter-${state.wordIndex}-${li}`);
    if (letterEl) {
      letterEl.classList.add(isCorrect ? 'correct' : 'incorrect');
      letterEl.classList.remove('cursor');
    }

    // track in our state
    if (!state.typed[state.wordIndex]) state.typed[state.wordIndex] = [];
    state.typed[state.wordIndex][li] = isCorrect ? 'correct' : 'incorrect';

    // tally the letter
    if (isCorrect) state.correctLetters++;
    else           state.incorrectLetters++;

    state.letterIndex++;
    setCursor(state.wordIndex, state.letterIndex);

  } else {
    // past end of word — extra character (shown in red, slightly faded)
    const wordEl = document.getElementById(`word-${state.wordIndex}`);
    if (wordEl) {
      const extra = document.createElement('span');
      extra.className = 'letter extra incorrect';
      extra.textContent = e.key;
      wordEl.appendChild(extra);
    }
    state.incorrectLetters++;
    state.letterIndex++;
  }

  updateLiveStats();
}

// =====================================================
// handleBackspace — removes the last typed character
// =====================================================
function handleBackspace() {
  if (state.letterIndex === 0) return; // nothing to delete

  state.letterIndex--;
  const li = state.letterIndex;

  const wordEl    = document.getElementById(`word-${state.wordIndex}`);
  const letterEl  = document.getElementById(`letter-${state.wordIndex}-${li}`);

  if (letterEl) {
    // was it an extra letter past word end? remove the whole span
    if (letterEl.classList.contains('extra')) {
      letterEl.remove();
    } else {
      // was a normal letter — reset its color
      letterEl.classList.remove('correct', 'incorrect', 'cursor');
    }
    // undo the tally for this letter
    if (state.typed[state.wordIndex] && state.typed[state.wordIndex][li]) {
      const wasCorrect = state.typed[state.wordIndex][li] === 'correct';
      if (wasCorrect) state.correctLetters = Math.max(0, state.correctLetters - 1);
      else            state.incorrectLetters = Math.max(0, state.incorrectLetters - 1);
      state.typed[state.wordIndex][li] = null;
    }
  }

  setCursor(state.wordIndex, state.letterIndex);
  updateLiveStats();
}

// =====================================================
// advanceWord — called on spacebar press
// checks if the word was completed correctly and moves on
// =====================================================
function advanceWord() {
  const currentWord = state.words[state.wordIndex];
  const typedLetters = state.typed[state.wordIndex] || [];

  // check if all letters were typed correctly and no extras exist
  const allCorrect = typedLetters.length === currentWord.length &&
    typedLetters.every(s => s === 'correct');

  if (allCorrect) state.correctWords++;

  // move to next word
  state.wordIndex++;
  state.letterIndex = 0;

  if (state.wordIndex >= state.words.length) {
    // ran out of words — just stop (shouldn't happen w/ 80 words + 30s)
    endGame();
    return;
  }

  markActiveWord(state.wordIndex);
  setCursor(state.wordIndex, 0);
  scrollWords();
  updateLiveStats();
}

// =====================================================
// startTimer — kicks off the countdown interval
// fires every 1000ms and decrements timeLeft
// =====================================================
function startTimer() {
  state.startTime = Date.now();

  state.timer = setInterval(() => {
    state.timeLeft--;
    timerDisplay.textContent = state.timeLeft;

    // get spicy when below 10 seconds
    if (state.timeLeft <= 10) {
      timerDisplay.classList.add('urgent');
    }

    // update live wpm every tick
    updateLiveStats();

    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      endGame();
    }
  }, 1000);
}

// =====================================================
// calcWPM — standard wpm formula
// (correct chars / 5) / minutes elapsed
// dividing by 5 treats avg word as 5 chars, industry standard
// =====================================================
function calcWPM() {
  if (!state.startTime) return 0;
  const elapsed = (Date.now() - state.startTime) / 1000 / 60; // in minutes
  if (elapsed === 0) return 0;
  return Math.round((state.correctLetters / 5) / elapsed);
}

// =====================================================
// calcAccuracy — correct / total typed * 100
// =====================================================
function calcAccuracy() {
  const total = state.correctLetters + state.incorrectLetters;
  if (total === 0) return 100;
  return Math.round((state.correctLetters / total) * 100);
}

// =====================================================
// updateLiveStats — refreshes the wpm + acc counters
// called on every keystroke so they feel snappy
// =====================================================
function updateLiveStats() {
  wpmDisplay.textContent = calcWPM();
  accDisplay.textContent = calcAccuracy();
}

// =====================================================
// endGame — timer hit zero, show results overlay
// =====================================================
function endGame() {
  state.finished = true;
  hiddenInput.blur();
  typingArena.classList.remove('focused');

  const finalWpm = calcWPM();
  const finalAcc = calcAccuracy();

  resultWpm.textContent     = finalWpm;
  resultAcc.textContent     = finalAcc + '%';
  resultCorrect.textContent = state.correctLetters;
  resultWrong.textContent   = state.incorrectLetters;

  // lil delay so the last keypress can register visually before overlay shows
  setTimeout(() => {
    resultsOverlay.classList.add('visible');
  }, 200);
}

// =====================================================
// resetGame — wipes everything and starts fresh
// called on restart btn click or mode switch
// =====================================================
function resetGame() {
  // kill any running timer
  if (state.timer) clearInterval(state.timer);

  // reset all state
  state = {
    words:            generateWords(WORD_COUNT),
    wordIndex:        0,
    letterIndex:      0,
    typed:            [],
    input:            '',
    timer:            null,
    timeLeft:         TIMER_DURATION,
    started:          false,
    finished:         false,
    correctLetters:   0,
    incorrectLetters: 0,
    correctWords:     0,
    startTime:        null,
  };

  // reset ui
  timerDisplay.textContent = TIMER_DURATION;
  timerDisplay.classList.remove('urgent');
  wpmDisplay.textContent   = '0';
  accDisplay.textContent   = '100';
  hintText.style.opacity   = '1';

  // hide results if showing
  resultsOverlay.classList.remove('visible');

  // scroll words back to top
  const wrap = document.getElementById('words-wrap');
  if (wrap) wrap.style.transform = 'translateY(0)';

  // re-render fresh words
  renderWords();

  // focus the hidden input so keypresses register immediately
  hiddenInput.focus();
  typingArena.classList.add('focused');
}

// =====================================================
// EVENT LISTENERS — wiring everything up
// =====================================================

// typing arena click → focus the hidden input
typingArena.addEventListener('click', () => {
  hiddenInput.focus();
  typingArena.classList.add('focused');
});

// any keypress on the page → redirect to hidden input if not focused
document.addEventListener('keydown', (e) => {
  // tab = quick restart shortcut, v nice ux
  if (e.key === 'Tab') {
    e.preventDefault();
    resetGame();
    return;
  }
  if (document.activeElement !== hiddenInput && !state.finished) {
    hiddenInput.focus();
    typingArena.classList.add('focused');
  }
});

// keydown on hidden input = main typing handler
hiddenInput.addEventListener('keydown', handleInput);

// track focus/blur for the arena glow state
hiddenInput.addEventListener('focus', () => typingArena.classList.add('focused'));
hiddenInput.addEventListener('blur',  () => {
  if (!state.finished) typingArena.classList.remove('focused');
});

// restart button in results screen
restartBtn.addEventListener('click', resetGame);

// mode buttons — switch timer duration
modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    // update the global timer duration then restart
    TIMER_DURATION = parseInt(btn.dataset.time);
    resetGame();
  });
});

// =====================================================
// INIT — kick the whole thing off on page load
// =====================================================
(function init() {
  state.words = generateWords(WORD_COUNT);
  renderWords();

  // auto-focus on load so user can start typing immediately
  // small timeout bc browsers sometimes block autofocus on init
  setTimeout(() => {
    hiddenInput.focus();
    typingArena.classList.add('focused');
  }, 100);
})();
// =====================================================
// custom cursor — osu-style dot with rainbow ghost trail
// =====================================================

// hide the default cursor
document.body.style.cursor = 'none';

// create the main dot
const cursorDot = document.createElement('div');
cursorDot.style.cssText = `
  position: fixed;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: white;
  pointer-events: none;
  z-index: 9999;
  transform: translate(-50%, -50%);
  transition: transform 0.05s ease;
`;
document.body.appendChild(cursorDot);

// trail config — tweak these
const TRAIL_COUNT = 12;   // number of ghost dots
const TRAIL_DELAY = 18;   // ms between each ghost (lower = tighter trail)

const rainbow = [
  '#ff6b6b','#ff8c42','#ffe066',
  '#69db7c','#4dabf7','#748ffc','#da77f2'
];

// create trail dots
const trail = Array.from({ length: TRAIL_COUNT }, (_, i) => {
  const dot = document.createElement('div');
  const size = Math.max(3, 9 - i * 0.5); // shrinks toward the tail
  dot.style.cssText = `
    position: fixed;
    width: ${size}px;
    height: ${size}px;
    border-radius: 50%;
    background: ${rainbow[i % rainbow.length]};
    pointer-events: none;
    z-index: 9998;
    transform: translate(-50%, -50%);
    opacity: ${1 - i / TRAIL_COUNT};
    transition: opacity 0.1s;
  `;
  document.body.appendChild(dot);
  return dot;
});

// position history for the trail
let positions = Array(TRAIL_COUNT).fill({ x: -100, y: -100 });
let mouse = { x: -100, y: -100 };

// track mouse position
document.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// animate the trail — staggered positions
let lastUpdate = 0;
function animateTrail(timestamp) {
  // move main dot instantly
  cursorDot.style.left = mouse.x + 'px';
  cursorDot.style.top  = mouse.y + 'px';

  // update trail positions on a delay
  if (timestamp - lastUpdate > TRAIL_DELAY) {
    positions = [{ x: mouse.x, y: mouse.y }, ...positions.slice(0, -1)];
    lastUpdate = timestamp;
  }

  // apply positions to trail dots
  trail.forEach((dot, i) => {
    dot.style.left = positions[i].x + 'px';
    dot.style.top  = positions[i].y + 'px';
  });

  requestAnimationFrame(animateTrail);
}

requestAnimationFrame(animateTrail);