const alphabet = [
  ["A", "Alpha"], ["B", "Bravo"], ["C", "Charlie"], ["D", "Delta"],
  ["E", "Echo"], ["F", "Foxtrot"], ["G", "Golf"], ["H", "Hotel"],
  ["I", "India"], ["J", "Juliett"], ["K", "Kilo"], ["L", "Lima"],
  ["M", "Mike"], ["N", "November"], ["O", "Oscar"], ["P", "Papa"],
  ["Q", "Quebec"], ["R", "Romeo"], ["S", "Sierra"], ["T", "Tango"],
  ["U", "Uniform"], ["V", "Victor"], ["W", "Whiskey"], ["X", "X-ray"],
  ["Y", "Yankee"], ["Z", "Zulu"]
];

const modes = ["learn", "cloud", "medical", "currency", "imsafe", "drills"];
const navItems = document.querySelectorAll(".nav-item");
const tabs = document.querySelectorAll(".mode-tab");
const panels = {
  learn: document.querySelector("#learn-panel"),
  cloud: document.querySelector("#cloud-panel"),
  medical: document.querySelector("#medical-panel"),
  currency: document.querySelector("#currency-panel"),
  imsafe: document.querySelector("#imsafe-panel"),
  drills: document.querySelector("#drills-panel")
};
const titles = {
  learn: ["The NATO phonetic alphabet", "Clear skies start with clear communication. Let’s get these call signs down."],
  cloud: ["Cloud knowledge", "A quick visual reference for cloud types and reported sky cover."],
  medical: ["Medical requirements", "Review your Transport Canada medical certificate and confirm its validity for your privileges."],
  currency: ["Currency requirements", "Check the separate recency requirements that apply to your licence and planned flight."],
  imsafe: ["IMSAFE self-check", "Take a moment to reflect on illness, medication, stress, alcohol, fatigue, and emotion/eating."],
  drills: ["Cold-Start drills", "Practise recalling your aircraft-specific emergency actions before opening the checklist."]
};
const pageLabels = {
  learn: ["NATO PHONETIC ALPHABET", "COMMUNICATIONS · 01"],
  cloud: ["CLOUD KNOWLEDGE", "WEATHER · 01"],
  medical: ["MEDICAL REQUIREMENTS", "PILOT CURRENCY · 01"],
  currency: ["CURRENCY REQUIREMENTS", "PILOT CURRENCY · 02"],
  imsafe: ["IMSAFE SELF-CHECK", "PREFLIGHT PULSE · 01"],
  drills: ["COLD-START DRILLS", "PREFLIGHT PULSE · 02"]
};

let mode = "learn";
let cardIndex = 0;
let revealed = false;
const drillPrompts = [
  "Engine problem during the takeoff roll",
  "Engine failure or severe power loss shortly after takeoff",
  "Engine failure or severe power loss in flight",
  "Smoke or fire in flight",
  "Electrical system problem, including smoke or overheating",
  "Precautionary or forced landing decision"
];
let drillOrder = [];
let drillIndex = 0;
let drillNeedsReview = 0;
let drillAssessed = false;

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

for (const control of [...navItems, ...tabs]) {
  control.addEventListener("click", () => {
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
const imsafeForm = document.querySelector("#imsafe-form");
const imsafeSubmit = document.querySelector("#imsafe-submit");
const imsafeResult = document.querySelector("#imsafe-result");

imsafeForm.addEventListener("change", () => {
  imsafeSubmit.disabled = imsafeForm.querySelectorAll("fieldset input:checked").length !== 6;
  imsafeResult.hidden = true;
  imsafeResult.classList.remove("has-concern");
});
imsafeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const hasConcern = imsafeForm.querySelector('input[value="concern"]:checked') !== null;
  imsafeResult.textContent = hasConcern
    ? "At least one concern was selected. Pause and address it before flying; consult an appropriate aviation medical or operational resource if needed. This tool cannot determine fitness to fly."
    : "No concern was selected in this self-check. That is not medical or operational clearance; continue to apply regulations, procedures, and your own judgment.";
  imsafeResult.classList.toggle("has-concern", hasConcern);
  imsafeResult.hidden = false;
});
imsafeForm.addEventListener("reset", () => {
  imsafeSubmit.disabled = true;
  imsafeResult.hidden = true;
  imsafeResult.classList.remove("has-concern");
});

function startDrills() {
  drillOrder = Array.from({ length: drillPrompts.length }, (_, index) => index);
  for (let index = drillOrder.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [drillOrder[index], drillOrder[randomIndex]] = [drillOrder[randomIndex], drillOrder[index]];
  }
  drillIndex = 0;
  drillNeedsReview = 0;
  document.querySelector("#drill-session").hidden = false;
  document.querySelector("#drill-complete").hidden = true;
  renderDrill();
}

function renderDrill() {
  drillAssessed = false;
  document.querySelector("#drill-count").textContent = `SCENARIO ${String(drillIndex + 1).padStart(2, "0")} / ${drillPrompts.length}`;
  document.querySelector("#drill-scenario").textContent = drillPrompts[drillOrder[drillIndex]];
  document.querySelector("#drill-response").value = "";
  document.querySelector("#drill-review").hidden = true;
  document.querySelector("#drill-marked").hidden = true;
  document.querySelector("#next-drill").disabled = true;
  document.querySelector("#next-drill").innerHTML = drillIndex === drillPrompts.length - 1
    ? 'Finish round <span aria-hidden="true">→</span>'
    : 'Next scenario <span aria-hidden="true">→</span>';
  for (const button of document.querySelectorAll("[data-drill-result]")) {
    button.disabled = false;
    button.classList.remove("is-selected");
  }
}

document.querySelector("#show-drill-review").addEventListener("click", () => {
  document.querySelector("#drill-review").hidden = false;
});
for (const button of document.querySelectorAll("[data-drill-result]")) {
  button.addEventListener("click", () => {
    if (drillAssessed) return;
    drillAssessed = true;
    const needsReview = button.dataset.drillResult === "review";
    if (needsReview) drillNeedsReview++;
    for (const option of document.querySelectorAll("[data-drill-result]")) {
      option.disabled = true;
    }
    const marked = document.querySelector("#drill-marked");
    marked.textContent = needsReview
      ? "Marked for review. Revisit the approved checklist and practise with an instructor or check pilot."
      : "Marked as recalled. Keep using the approved aircraft checklist to verify your memory.";
    marked.hidden = false;
    document.querySelector("#next-drill").disabled = false;
  });
}
document.querySelector("#next-drill").addEventListener("click", () => {
  if (!drillAssessed) return;
  if (drillIndex === drillPrompts.length - 1) {
    document.querySelector("#drill-session").hidden = true;
    document.querySelector("#drill-complete").hidden = false;
    document.querySelector("#drill-summary").textContent = drillNeedsReview === 0
      ? "No scenarios were marked for review. This is a self-assessment, not a proficiency check."
      : `${drillNeedsReview} of ${drillPrompts.length} scenarios were marked for review. Revisit them in your approved aircraft checklist and with an instructor or check pilot.`;
    return;
  }
  drillIndex++;
  renderDrill();
});
document.querySelector("#restart-drills").addEventListener("click", startDrills);
document.addEventListener("keydown", (event) => {
  if (mode !== "learn" || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight") moveCard(1);
  if (event.key === "ArrowLeft") moveCard(-1);
});

renderCard();
startDrills();
