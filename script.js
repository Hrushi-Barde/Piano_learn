// Only set up the piano controls on the practice page.
const pianoKeyboard = document.querySelector("#pianoKeyboard");

if (pianoKeyboard) {
  const pianoKeys = Array.from(pianoKeyboard.querySelectorAll(".piano-key"));
  const audioContextClass = window.AudioContext || window.webkitAudioContext;
  const activeNotes = new Map();
  const activePointers = new Map();
  let audioContext;

  // The number of each computer key is its note on the piano.
  const computerKeyNotes = new Map([
    ["KeyA", "C4"],
    ["KeyW", "C#4"],
    ["KeyS", "D4"],
    ["KeyE", "D#4"],
    ["KeyD", "E4"],
    ["KeyF", "F4"],
    ["KeyT", "F#4"],
    ["KeyG", "G4"],
    ["KeyY", "G#4"],
    ["KeyH", "A4"],
    ["KeyU", "A#4"],
    ["KeyJ", "B4"]
  ]);

  // Convert a MIDI note number into the frequency Web Audio uses.
  function midiToFrequency(midiNote) {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }

  // Find the matching button so it can light up while its note plays.
  function findPianoKey(note) {
    return pianoKeys.find((key) => key.dataset.note === note);
  }

  function updateKeyHighlight(note, isActive) {
    const key = findPianoKey(note);
    if (key) {
      key.classList.toggle("is-active", isActive);
      key.setAttribute("aria-pressed", String(isActive));
    }
  }

  // Create one sound for a note, or add another input source to that sound.
  function startNote(note, source) {
    if (!audioContextClass) {
      return;
    }

    if (!audioContext) {
      audioContext = new audioContextClass();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    let voice = activeNotes.get(note);
    if (voice) {
      voice.sources.add(source);
      return;
    }

    const key = findPianoKey(note);
    if (!key) {
      return;
    }

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = "triangle";
    oscillator.frequency.value = midiToFrequency(Number(key.dataset.midi));
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(now);

    voice = { oscillator, volume, sources: new Set([source]) };
    activeNotes.set(note, voice);
    updateKeyHighlight(note, true);
  }

  // Fade a note out only after every input holding it has been released.
  function stopNote(note, source) {
    const voice = activeNotes.get(note);
    if (!voice) {
      return;
    }

    voice.sources.delete(source);
    if (voice.sources.size > 0) {
      return;
    }

    const now = audioContext.currentTime;
    voice.volume.gain.cancelScheduledValues(now);
    voice.volume.gain.setTargetAtTime(0.0001, now, 0.04);
    voice.oscillator.stop(now + 0.2);
    activeNotes.delete(note);
    updateKeyHighlight(note, false);
  }

  // Pressing and holding a piano key plays the note until it is released.
  pianoKeys.forEach((key) => {
    key.setAttribute("aria-pressed", "false");

    key.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const note = key.dataset.note;
      const source = `pointer-${event.pointerId}`;
      activePointers.set(event.pointerId, { note, source });
      key.setPointerCapture(event.pointerId);
      startNote(note, source);
    });

    function releasePointer(event) {
      const pressed = activePointers.get(event.pointerId);
      if (pressed) {
        stopNote(pressed.note, pressed.source);
        activePointers.delete(event.pointerId);
      }
    }

    key.addEventListener("pointerup", releasePointer);
    key.addEventListener("pointercancel", releasePointer);

    // Let keyboard users activate a focused piano key with Enter or Space.
    key.addEventListener("click", (event) => {
      if (event.detail === 0) {
        const note = key.dataset.note;
        const source = `button-${note}`;
        startNote(note, source);
        window.setTimeout(() => stopNote(note, source), 220);
      }
    });
  });

  // Computer-key presses play notes, and releasing them stops the sound.
  document.addEventListener("keydown", (event) => {
    const note = computerKeyNotes.get(event.code);
    const typingInField = event.target instanceof HTMLElement &&
      event.target.closest("input, textarea, select, [contenteditable='true']");

    if (!note || event.repeat || typingInField) {
      return;
    }

    event.preventDefault();
    startNote(note, `keyboard-${event.code}`);
  });

  document.addEventListener("keyup", (event) => {
    const note = computerKeyNotes.get(event.code);
    if (note) {
      stopNote(note, `keyboard-${event.code}`);
    }
  });

  // Stop any held notes if the browser window loses focus.
  window.addEventListener("blur", () => {
    activePointers.forEach((pressed) => stopNote(pressed.note, pressed.source));
    activePointers.clear();
    computerKeyNotes.forEach((note, code) => stopNote(note, `keyboard-${code}`));
  });
}



/* ===== Lessons page features =====
   Wrapped in its own function so its variable names can't clash with
   anything already in script.js (for example on the practice page). */
(function () {
  // Only run on pages that have a mini piano (the lessons page).
  if (!document.querySelector(".mini-piano")) return;

  // [note name, frequency in Hz, is it a black key?] for one octave from C to the next C.
  const NOTES = [
    ["C", 261.63, 0], ["C#", 277.18, 1], ["D", 293.66, 0], ["D#", 311.13, 1], ["E", 329.63, 0],
    ["F", 349.23, 0], ["F#", 369.99, 1], ["G", 392.00, 0], ["G#", 415.30, 1], ["A", 440.00, 0],
    ["A#", 466.16, 1], ["B", 493.88, 0], ["C", 523.25, 0]
  ];

  let audioCtx;
  function playNote(i) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = NOTES[i][1];
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1);
  }

  function flash(piano, i) {
    const key = piano.querySelector('[data-i="' + i + '"]');
    key.classList.add("pressed");
    setTimeout(() => key.classList.remove("pressed"), 350);
  }

  function pressKey(piano, i) {
  playNote(i);
  flash(piano, i);
  // Show the note name if this keyboard has a display (used in Lesson 5).
  const out = piano.dataset.display && document.getElementById(piano.dataset.display);
  if (out) out.textContent = NOTES[i][0];
}

  // Build every mini piano from the NOTES list.
  document.querySelectorAll(".mini-piano").forEach(piano => {
    const highlights = (piano.dataset.highlight || "").split(",").filter(Boolean).map(Number);
    let whiteCount = 0;
    NOTES.forEach((note, i) => {
      const key = document.createElement("div");
      key.dataset.i = i;
      key.tabIndex = 0;
      key.setAttribute("role", "button");
      key.setAttribute("aria-label", "Play " + note[0]);
      if (note[2]) {
        key.className = "key black";
        key.style.left = (whiteCount * 12.5 - 3.5) + "%";
      } else {
        key.className = "key white" + (highlights.includes(i) ? " hl" : "");
        key.style.left = (whiteCount * 12.5) + "%";
        key.textContent = note[0];
        whiteCount++;
      }
      key.addEventListener("click", () => pressKey(piano, i));
      key.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pressKey(piano, i); }
      });
      piano.appendChild(key);
    });
  });

  // "Listen" buttons: play notes one by one (scale) or together (chord).
  document.querySelectorAll(".play-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const piano = document.getElementById(btn.dataset.target);
      const notes = btn.dataset.notes.split(",").map(Number);
      notes.forEach((n, step) => {
        const delay = btn.dataset.mode === "seq" ? step * 450 : 0;
        setTimeout(() => pressKey(piano, n), delay);
      });
    });
  });

  // Quizzes: click an answer to see if it is right.
  document.querySelectorAll(".quiz").forEach(quiz => {
    const feedback = quiz.querySelector(".quiz-feedback");
    quiz.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        const right = btn.textContent.trim() === quiz.dataset.answer;
        quiz.querySelectorAll("button").forEach(b => b.classList.remove("correct", "wrong"));
        btn.classList.add(right ? "correct" : "wrong");
        feedback.textContent = right ? "Correct! Well done." : "Not quite. Try again.";
      });
    });
  });

  // Progress tracker: remembers finished lessons in the browser.
  const STORE_KEY = "pianoLessonsDone";
  let done = [];
  try { done = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { done = []; }

  function updateProgress() {
    const total = document.querySelectorAll(".lesson-done").length;
    const pct = Math.round((done.length / total) * 100);
    document.getElementById("progressBar").style.width = pct + "%";
    document.getElementById("progressWrap").setAttribute("aria-valuenow", pct);
    document.getElementById("progressText").textContent = done.length + " of " + total + " lessons complete";
    document.querySelectorAll(".accordion-item").forEach(item => {
      item.classList.toggle("done", done.includes(item.dataset.lesson));
    });
  }

  document.querySelectorAll(".lesson-done").forEach(box => {
    box.checked = done.includes(box.dataset.lesson);
    box.addEventListener("change", () => {
      const id = box.dataset.lesson;
      done = box.checked ? [...new Set([...done, id])] : done.filter(x => x !== id);
      try { localStorage.setItem(STORE_KEY, JSON.stringify(done)); } catch (e) {}
      updateProgress();
    });
  });
    updateProgress();

  // Share these with the Lesson 5 code below.
  window.PianoLessons = { NOTES, playNote, pressKey };
})();

/* ===== Lesson 5: ear-training quiz and metronome =====
   Needs the PianoLessons object from Change 3 above. */
(function () {
  const lessons = window.PianoLessons;
  if (!lessons || !document.getElementById("noteQuiz")) return;

  /* ---------- "Which note is this?" quiz ---------- */
  const WHITE_KEYS = [0, 2, 4, 5, 7, 9, 11];   // positions of C D E F G A B in NOTES
  let current = null;       // the note currently playing
  let answered = true;      // has the current note been answered?
  let score = 0, asked = 0;

  const playBtn = document.getElementById("nqPlay");
  const replayBtn = document.getElementById("nqReplay");
  const feedback = document.getElementById("nqFeedback");
  const scoreEl = document.getElementById("nqScore");
  const answerBtns = document.querySelectorAll("#nqAnswers button");

  function clearAnswerColours() {
    answerBtns.forEach(b => b.classList.remove("correct", "wrong"));
  }

  function newNote() {
    current = WHITE_KEYS[Math.floor(Math.random() * WHITE_KEYS.length)];
    answered = false;
    clearAnswerColours();
    feedback.textContent = "Which note was that?";
    playBtn.textContent = "Next note";
    lessons.playNote(current);
  }

  playBtn.addEventListener("click", () => {
    if (answered) newNote();
    else lessons.playNote(current);
  });

  replayBtn.addEventListener("click", () => {
    if (current !== null) lessons.playNote(current);
    else feedback.textContent = 'Press "Play a note" first.';
  });

  answerBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      if (current === null) { feedback.textContent = 'Press "Play a note" first.'; return; }
      if (answered) { feedback.textContent = 'Press "Next note" to continue.'; return; }
      const correctName = lessons.NOTES[current][0];
      const right = btn.dataset.note === correctName;
      asked++;
      if (right) score++;
      answered = true;
      clearAnswerColours();
      btn.classList.add(right ? "correct" : "wrong");
      feedback.textContent = right ? "Correct!" : "Not quite. It was " + correctName + ".";
      scoreEl.textContent = "Score: " + score + " / " + asked;
    });
  });

  document.getElementById("nqReset").addEventListener("click", () => {
    score = 0; asked = 0; current = null; answered = true;
    clearAnswerColours();
    scoreEl.textContent = "Score: 0 / 0";
    feedback.textContent = 'Press "Play a note" to start.';
    playBtn.textContent = "Play a note";
  });

  /* ---------- Metronome ---------- */
  const startBtn = document.getElementById("metroStart");
  const bpmRange = document.getElementById("bpmRange");
  const bpmLabel = document.getElementById("bpmLabel");
  const dots = document.querySelectorAll(".beat-dot");
  let metroCtx, timer = null, beat = 0;

  function click(accent) {
    metroCtx = metroCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = metroCtx.createOscillator();
    const gain = metroCtx.createGain();
    osc.frequency.value = accent ? 1500 : 1000;   // beat one sounds higher
    gain.gain.setValueAtTime(0.25, metroCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, metroCtx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(metroCtx.destination);
    osc.start();
    osc.stop(metroCtx.currentTime + 0.07);
  }

  function tick() {
    dots.forEach(d => d.classList.remove("active"));
    dots[beat].classList.add("active");
    click(beat === 0);
    beat = (beat + 1) % dots.length;
  }

  function startMetronome() {
    beat = 0;
    tick();
    timer = setInterval(tick, 60000 / Number(bpmRange.value));
    startBtn.textContent = "Stop";
  }

  function stopMetronome() {
    clearInterval(timer);
    timer = null;
    dots.forEach(d => d.classList.remove("active"));
    startBtn.textContent = "Start";
  }

  startBtn.addEventListener("click", () => (timer ? stopMetronome() : startMetronome()));

  bpmRange.addEventListener("input", () => {
    bpmLabel.textContent = bpmRange.value;
    if (timer) {                       // change speed while running
      clearInterval(timer);
      timer = setInterval(tick, 60000 / Number(bpmRange.value));
    }
  });

  // Stop the clicking when the lesson is closed.
  document.getElementById("lessonFive").addEventListener("hide.bs.collapse", stopMetronome);
})();