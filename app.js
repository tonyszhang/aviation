const alphabet = [
  ["A", "Alpha"], ["B", "Bravo"], ["C", "Charlie"], ["D", "Delta"],
  ["E", "Echo"], ["F", "Foxtrot"], ["G", "Golf"], ["H", "Hotel"],
  ["I", "India"], ["J", "Juliett"], ["K", "Kilo"], ["L", "Lima"],
  ["M", "Mike"], ["N", "November"], ["O", "Oscar"], ["P", "Papa"],
  ["Q", "Quebec"], ["R", "Romeo"], ["S", "Sierra"], ["T", "Tango"],
  ["U", "Uniform"], ["V", "Victor"], ["W", "Whiskey"], ["X", "X-ray"],
  ["Y", "Yankee"], ["Z", "Zulu"]
];

const modes = ["learn", "quiz", "reference", "cloud"];
const navItems = document.querySelectorAll(".nav-item");
const tabs = document.querySelectorAll(".mode-tab");
const panels = {
  learn: document.querySelector("#learn-panel"),
  quiz: document.querySelector("#quiz-panel"),
  reference: document.querySelector("#reference-panel"),
  cloud: document.querySelector("#cloud-panel")
};
const titles = {
  learn: ["The NATO phonetic alphabet", "Clear skies start with clear communication. Let’s get these call signs down."],
  quiz: ["NATO alphabet quick quiz", "A few quick questions to help the NATO phonetic alphabet stick. You’ve got this."],
  reference: ["NATO alphabet A–Z reference", "The whole NATO phonetic alphabet, ready when you need a quick refresher."],
  cloud: ["Cloud knowledge", "A quick visual reference for cloud types and reported sky cover."]
};
const pageLabels = {
  learn: ["NATO PHONETIC ALPHABET", "COMMUNICATIONS · 01"],
  quiz: ["NATO PHONETIC ALPHABET", "COMMUNICATIONS · 01"],
  reference: ["NATO PHONETIC ALPHABET", "COMMUNICATIONS · 01"],
  cloud: ["CLOUD KNOWLEDGE", "WEATHER · 02"]
};

let mode = "learn";
let cardIndex = 0;
let revealed = false;
let questionIndex = 0;
let score = 0;
let answered = false;
let questionOrder = [];

function setMode(nextMode) {
  if (!modes.includes(nextMode)) return;
  mode = nextMode;
  for (const item of navItems) {
    const active = item.dataset.mode === mode;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  for (const tab of tabs) {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  }
  for (const [name, panel] of Object.entries(panels)) panel.hidden = name !== mode;
  document.querySelector("#breadcrumb-current").textContent = pageLabels[mode][0];
  document.querySelector("#page-topic").textContent = pageLabels[mode][1];
  document.querySelector("#page-title").textContent = titles[mode][0];
  document.querySelector("#page-description").textContent = titles[mode][1];
}

function renderCard() {
  const [letter, word] = alphabet[cardIndex];
  document.querySelector("#flashcard").setAttribute("aria-label", `${revealed ? "Hide" : "Reveal"} ${letter} flashcard answer`);
  document.querySelector("#card-letter").textContent = letter;
  document.querySelector("#card-answer").textContent = word;
  document.querySelector("#card-letter").hidden = revealed;
  document.querySelector("#card-answer").hidden = !revealed;
  document.querySelector("#card-overline").textContent = revealed ? "THE WORD IS" : "YOUR LETTER IS";
  document.querySelector("#card-prompt").textContent = revealed ? `${letter} as in ${word}.` : "Think of the word before you reveal it.";
  document.querySelector("#reveal-card").innerHTML = revealed
    ? 'Hide answer <span class="button-arrow" aria-hidden="true">↻</span>'
    : 'Reveal answer <span class="button-arrow" aria-hidden="true">↗</span>';
  const count = String(cardIndex + 1).padStart(2, "0");
  document.querySelector("#card-count").innerHTML = `${count} <span class="count-divider">/</span> 26`;
  document.querySelector("#progress-copy").innerHTML = `${count} <span>/ 26</span>`;
  document.querySelector("#progress-fill").style.width = `${((cardIndex + 1) / alphabet.length) * 100}%`;
}

function moveCard(amount) {
  cardIndex = (cardIndex + amount + alphabet.length) % alphabet.length;
  revealed = false;
  renderCard();
}

function renderReference() {
  const grid = document.querySelector("#reference-grid");
  grid.replaceChildren(...alphabet.map(([letter, word]) => {
    const item = document.createElement("div");
    item.className = "reference-item";
    const letterLabel = document.createElement("span");
    letterLabel.className = "reference-letter";
    letterLabel.textContent = letter;
    const wordLabel = document.createElement("span");
    wordLabel.className = "reference-word";
    wordLabel.textContent = word;
    item.append(letterLabel, wordLabel);
    return item;
  }));
}

function startQuiz() {
  questionOrder = Array.from({ length: alphabet.length }, (_, index) => index);
  for (let index = questionOrder.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [questionOrder[index], questionOrder[randomIndex]] = [questionOrder[randomIndex], questionOrder[index]];
  }
  questionIndex = 0;
  score = 0;
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const currentIndex = questionOrder[questionIndex];
  const [letter, word] = alphabet[currentIndex];
  const count = String(questionIndex + 1).padStart(2, "0");
  document.querySelector("#quiz-kicker").textContent = `QUESTION ${count} / 26`;
  document.querySelector("#quiz-question").textContent = `Which word represents the letter ${letter}?`;
  document.querySelector("#quiz-score").textContent = `SCORE   ${score} / ${questionIndex}`;
  document.querySelector("#quiz-progress-fill").style.width = `${(questionIndex / alphabet.length) * 100}%`;
  document.querySelector("#quiz-feedback").textContent = "";
  document.querySelector("#quiz-feedback").classList.remove("is-incorrect");
  document.querySelector("#next-question").disabled = true;

  const wrongAnswers = alphabet
    .filter((_, index) => index !== currentIndex)
    .map((entry) => entry[1]);
  const options = [word];
  while (options.length < 4) {
    const candidate = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
    if (!options.includes(candidate)) options.push(candidate);
  }
  for (let index = options.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [options[index], options[randomIndex]] = [options[randomIndex], options[index]];
  }

  const container = document.querySelector("#answer-options");
  container.replaceChildren(...options.map((option, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.dataset.answer = option;
    const key = document.createElement("span");
    key.className = "option-letter";
    key.textContent = String.fromCharCode(65 + index);
    const label = document.createElement("span");
    label.textContent = option;
    button.append(key, label);
    button.addEventListener("click", () => chooseAnswer(button, word));
    return button;
  }));
}

function chooseAnswer(selected, correctAnswer) {
  if (answered) return;
  answered = true;
  const correct = selected.dataset.answer === correctAnswer;
  if (correct) score++;
  for (const option of document.querySelectorAll(".answer-option")) {
    option.disabled = true;
    if (option.dataset.answer === correctAnswer) option.classList.add("is-correct");
  }
  if (!correct) selected.classList.add("is-incorrect");
  const feedback = document.querySelector("#quiz-feedback");
  feedback.textContent = correct ? "That’s right. Nice work." : `Not quite — the answer is ${correctAnswer}.`;
  feedback.classList.toggle("is-incorrect", !correct);
  document.querySelector("#quiz-score").textContent = `SCORE   ${score} / ${questionIndex + 1}`;
  document.querySelector("#quiz-progress-fill").style.width = `${((questionIndex + 1) / alphabet.length) * 100}%`;
  document.querySelector("#next-question").disabled = false;
  document.querySelector("#next-question").innerHTML = questionIndex === alphabet.length - 1
    ? 'Start again <span class="button-arrow" aria-hidden="true">↻</span>'
    : 'Next question <span class="button-arrow" aria-hidden="true">→</span>';
}

for (const control of [...navItems, ...tabs]) {
  control.addEventListener("click", () => {
    if (control.dataset.mode === "quiz" && mode !== "quiz") startQuiz();
    setMode(control.dataset.mode);
  });
}
document.querySelector("#previous-card").addEventListener("click", () => moveCard(-1));
document.querySelector("#next-card").addEventListener("click", () => moveCard(1));
document.querySelector("#reveal-card").addEventListener("click", () => {
  revealed = !revealed;
  renderCard();
});
document.querySelector("#flashcard").addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  revealed = !revealed;
  renderCard();
});
document.querySelector("#flashcard").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  revealed = !revealed;
  renderCard();
});
document.querySelector("#next-question").addEventListener("click", () => {
  if (!answered) return;
  if (questionIndex === alphabet.length - 1) {
    startQuiz();
    return;
  }
  questionIndex++;
  renderQuestion();
});
document.addEventListener("keydown", (event) => {
  if (mode !== "learn" || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight") moveCard(1);
  if (event.key === "ArrowLeft") moveCard(-1);
});

renderCard();
renderReference();
startQuiz();
