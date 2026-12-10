(() => {
  const patterns = [
    [0, 1, 2, 4, 3, 5, 6, 7, 8],
    [0, 1, 2, 4, 3, 5, 8, 7, 6],
    [0, 1, 2, 4, 3, 5, 6, 8, 7, 9, 10, 11]
  ];
  const levels = ['EASY', 'MEDIUM', 'HARD'];
  const box = document.getElementById('box');
  const patternText = document.getElementById('pattern');
  const result = document.getElementById('result');
  const roundText = document.getElementById('round');
  const attemptText = document.getElementById('attempt');
  const playerName = document.getElementById('playerName');
  const startButton = document.getElementById('startButton');
  const submitButton = document.getElementById('submitButton');
  const resetButton = document.getElementById('resetButton');
  const gameHelp = document.getElementById('gameHelp');
  const dots = [];

  let round = 0;
  let attempts = 5;
  let selected = [];
  let state = 'idle';
  let timeoutId;
  let roundsCleared = 0;

  for (let i = 0; i < 12; i += 1) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.textContent = String(i + 1);
    dot.setAttribute('aria-label', 'Dot ' + (i + 1));
    dot.disabled = true;
    dot.addEventListener('click', () => join(i, dot));
    dots.push(dot);
    box.appendChild(dot);
  }

  startButton.addEventListener('click', startGame);
  submitButton.addEventListener('click', check);
  resetButton.addEventListener('click', resetDots);

  function startGame() {
    const name = playerName.value.trim();
    if (!name) {
      patternText.textContent = 'Please enter your name before starting.';
      playerName.focus();
      return;
    }
    window.clearTimeout(timeoutId);
    round = 0;
    roundsCleared = 0;
    attempts = 5;
    state = 'playing';
    playerName.disabled = true;
    startButton.disabled = true;
    startButton.textContent = 'Game in progress';
    gameHelp.textContent = 'Follow the sequence, then submit your dot order.';
    nextRound();
  }

  function nextRound() {
    selected = [];
    resetColors();
    result.textContent = '';
    result.className = 'game-result';
    roundText.textContent = 'ROUND ' + (round + 1) + ' · ' + levels[round];
    attemptText.innerHTML = attempts + ' <small>TRIES</small>';
    patternText.textContent = 'Remember: ' + patterns[round].map((n) => n + 1).join(' → ');
    setDotsDisabled(true);
    submitButton.disabled = true;
    resetButton.disabled = true;
    state = 'watching';

    timeoutId = window.setTimeout(() => {
      if (state !== 'watching') return;
      patternText.textContent = 'Now draw the pattern!';
      state = 'playing';
      setDotsDisabled(false);
      resetButton.disabled = false;
      updateSubmitButton();
    }, 3000);
  }

  function join(index, dot) {
    if (state !== 'playing' || selected.includes(index)) return;
    selected.push(index);
    dot.classList.add('selected');
    dot.setAttribute('aria-pressed', 'true');
    updateSubmitButton();
  }

  function resetDots() {
    if (state !== 'playing') return;
    selected = [];
    resetColors();
    updateSubmitButton();
  }

  function check() {
    if (state !== 'playing') return;
    const expected = patterns[round];
    const correct = selected.length === expected.length && selected.every((value, index) => value === expected[index]);
    state = 'feedback';
    setDotsDisabled(true);
    submitButton.disabled = true;
    resetButton.disabled = true;

    if (correct) {
      roundsCleared = round + 1;
      result.textContent = '✓ Lovely work! Pattern matched.';
      result.className = 'game-result';
      if (round === patterns.length - 1) {
        state = 'ended';
        patternText.textContent = '🏆 You completed every round!';
        result.textContent = '🏆 Congratulations, ' + playerName.value.trim() + '! You are a pattern pro.';
        result.className = 'game-result final';
        attemptText.innerHTML = '3 <small>ROUNDS</small>';
        finishGame('won');
        return;
      }
      patternText.textContent = 'Round complete! Get ready for ' + levels[round + 1].toLowerCase() + '.';
      timeoutId = window.setTimeout(() => {
        if (state !== 'feedback') return;
        round += 1;
        attempts = 5;
        nextRound();
      }, 1200);
      return;
    }

    attempts -= 1;
    attemptText.innerHTML = attempts + ' <small>TRIES</small>';
    result.textContent = 'Not quite—give it another try.';
    result.className = 'game-result error';
    timeoutId = window.setTimeout(() => {
      if (state !== 'feedback') return;
      selected = [];
      resetColors();
      if (attempts === 0) {
        state = 'ended';
        patternText.textContent = 'Game over. Press Play again for another go.';
        result.textContent = 'Nice effort, ' + playerName.value.trim() + '. Try again when you’re ready!';
        result.className = 'game-result error';
        finishGame('played');
      } else {
        state = 'playing';
        patternText.textContent = 'Try again! Draw the pattern.';
        setDotsDisabled(false);
        resetButton.disabled = false;
      }
    }, 1000);
  }

  function finishGame(outcome) {
    const record = {
      name: playerName.value.trim().slice(0, 24),
      result: outcome,
      roundsCleared,
      date: new Date().toISOString()
    };
    try {
      const existing = JSON.parse(localStorage.getItem('sPatternRecords') || '[]');
      const records = Array.isArray(existing) ? existing : [];
      records.unshift(record);
      localStorage.setItem('sPatternRecords', JSON.stringify(records.slice(0, 5)));
      gameHelp.textContent = 'Result saved on this browser. See the latest five players on the home page.';
    } catch (error) {
      gameHelp.textContent = 'Your game is complete, but this browser could not save the result.';
    }
    playerName.disabled = false;
    startButton.disabled = false;
    startButton.textContent = 'Play again';
    startButton.focus();
  }

  function resetColors() {
    dots.forEach((dot) => {
      dot.classList.remove('selected');
      dot.setAttribute('aria-pressed', 'false');
    });
  }

  function setDotsDisabled(disabled) {
    dots.forEach((dot) => { dot.disabled = disabled; });
    box.classList.toggle('locked', disabled);
  }

  function updateSubmitButton() {
    submitButton.disabled = state !== 'playing' || selected.length === 0;
  }
})();
