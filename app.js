// --- Platform Configuration ---
const PLATFORM_CONFIG = {
  checkoutUrl: "", // Connect Payhip / Cosmofeed / Razorpay URL when ready
  contactEmail: "himanshuarya105@gmail.com",
  web3formsKey: "", // Add free Web3Forms access_key when deploying live for background emails
};

const PRODUCTS = {
  "p-us-sat": {
    title: "Digital SAT & AP Math Power Pack",
    currency: "USD",
    price: 12,
    samples: [
      "SAT Hard Module 2: Infinitely many solutions & parameter bounds.",
      "SAT Quadratics: Vertex-to-roots & discriminant inequalities.",
      "AP Calculus & Stats: Second FTC, related rates & sampling SE.",
    ],
  },
  "p-us-rental": {
    title: "US Rental & Airbnb Cash-Flow Model",
    currency: "USD",
    price: 15,
    samples: [
      "Acquisition, mortgage P&I, and property tax breakdown.",
      "Occupancy sensitivity matrix (50% to 90%).",
      "Cap Rate, Cash-on-Cash Return & DSCR dashboard.",
    ],
  },
  "p-us-roas": {
    title: "E-Commerce Unit Economics & ROAS Sheet",
    currency: "USD",
    price: 12,
    samples: [
      "Per-order waterfall: Price -> COGS -> Shipping -> Ad Cost -> Net Profit.",
      "Break-Even ROAS matrix across return rates.",
      "12-month inventory reorder & cash-flow planner.",
    ],
  },
  "p-in-c10": {
    title: "Class 10 Board Exam 150-Question Power Pack",
    currency: "INR",
    price: 149,
    samples: [
      "CBSE/ICSE PYQs: Boat upstream/downstream, HCF remainders & missing-frequency median.",
      "Case Studies: Heights & Distances two-ship depression & AP seating.",
      "Trigonometry identities & stepwise board marking scheme.",
    ],
  },
  "p-in-c12": {
    title: "Class 12 Calculus, Vectors & 3D Rapid Revision",
    currency: "INR",
    price: 199,
    samples: [
      "Integrals PYQs: King's Property, log(1+tan x) & partial fractions.",
      "3D Geometry: Skew lines shortest distance & foot of perpendicular.",
      "Bayes' Theorem, LPP constraints & A² - 5A + 7I = O inverse drills.",
    ],
  },
  "p-in-c911": {
    title: "Class 9 & 11 Foundation Formula & Drill Vault",
    currency: "INR",
    price: 129,
    samples: [
      "Class 9: Heron's Formula, Circles, Polynomials & Surface Areas.",
      "Class 11: P&C, Binomial Theorem, Conic Sections & Limits.",
      "Complete theorem quick-reference revision sheet.",
    ],
  },
};

const TOPICS = window.MATH_TOPICS || [];
const CART_KEY = "apexmath_cart_v1";
const THEME_KEY = "apexmath_theme_v1";
let currentHeroProblem = null;
let cart = [];

// --- Light / Dark Theme Switcher ---
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.innerHTML = isDark ? "&#9728; Light" : "&#9790; Dark";
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch {}
applyTheme(savedTheme);

const themeToggleBtn = document.getElementById("theme-toggle-btn");
if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    if (typeof drawGraph === "function") drawGraph();
  });
}

try {
  const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  if (Array.isArray(saved)) cart = saved.filter((id) => PRODUCTS[id]);
} catch {
  cart = [];
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
}

function formatMoney(amount, currency) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

// --- Mobile Nav ---
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
}

function normalizeAns(str) {
  return String(str).toLowerCase().replace(/\s+/g, "").replace(/[₹$€£,]/g, "");
}

function isAnswerMatch(userInput, item) {
  const cleanUser = normalizeAns(userInput);
  if (!cleanUser) return false;
  if (item.numericAnswer !== undefined && !Number.isNaN(Number(cleanUser))) {
    return Math.abs(Number(cleanUser) - item.numericAnswer) < 0.05;
  }
  const cleanAns = normalizeAns(item.answer);
  return cleanUser === cleanAns || cleanAns.includes(cleanUser);
}

function getSolutionSteps(item) {
  if (Array.isArray(item.steps) && item.steps.length) return item.steps;
  const raw = String(item.solution || "").trim();
  if (!raw) return [];
  // Split logical derivation arrows and sentence breaks (avoiding decimals like 0.5 or 1.41)
  const parts = raw
    .split(/\s*=>\s*|\.(?=\s+[A-Z(])|;\s+/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
  return parts.length ? parts : [raw];
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildStepwiseHtml(item) {
  const steps = getSolutionSteps(item);
  const itemsHtml = steps
    .map((step, idx) => `<li><strong>Step ${idx + 1}:</strong> ${escapeHtml(step)}</li>`)
    .join("");
  return `<div class="muted"><strong>Step-by-Step Solution:</strong></div>
          <ol class="step-list">${itemsHtml}</ol>
          <div class="step-answer">Final Answer: ${escapeHtml(item.answer)}</div>`;
}

// --- Hero Live Sample Challenge (index.html) ---
function loadHeroSample() {
  const qText = document.getElementById("hero-q-text");
  if (!qText || !TOPICS.length) return;
  const hardTopics = TOPICS.filter((t) => ["c10-quadratics", "s10-light-optics", "c12-integrals", "us-sat-linear", "us-sat-quad", "us-ap-calc"].includes(t.id));
  const pool = hardTopics.length ? hardTopics : TOPICS;
  const topic = pool[Math.floor(Math.random() * pool.length)];
  const sym = topic.track === "us" || topic.track === "global" ? "$" : "₹";
  const item = topic.generate(sym, 0);
  currentHeroProblem = { topic, item };

  document.getElementById("hero-q-board").textContent = item.pattern || topic.board;
  qText.textContent = item.q;
  document.getElementById("hero-q-input").value = "";
  document.getElementById("hero-q-feedback").textContent = "";
  const heroSol = document.getElementById("hero-q-solution");
  heroSol.innerHTML = buildStepwiseHtml(item);
  heroSol.classList.add("hidden");
}

const heroNext = document.getElementById("hero-q-next");
if (heroNext) {
  heroNext.addEventListener("click", loadHeroSample);
  document.getElementById("hero-q-reveal").addEventListener("click", () => {
    document.getElementById("hero-q-solution").classList.toggle("hidden");
  });
  document.getElementById("hero-q-check").addEventListener("click", () => {
    if (!currentHeroProblem) return;
    const val = document.getElementById("hero-q-input").value;
    const fb = document.getElementById("hero-q-feedback");
    document.getElementById("hero-q-solution").classList.remove("hidden");
    if (isAnswerMatch(val, currentHeroProblem.item)) {
      fb.textContent = "Correct!";
      fb.style.color = "#34d399";
    } else {
      fb.textContent = `Answer: ${currentHeroProblem.item.answer}`;
      fb.style.color = "#fbbf24";
    }
  });
  loadHeroSample();
}

// --- Reusable Studio Controller (Used on us-prep.html and india-boards.html) ---
function getSubjectName(t) {
  if (t.board === "Class 9 (CBSE / ICSE / State)") return "Class 9 — Mathematics";
  if (t.board === "Class 10 Board Exam") return "Class 10 — Mathematics";
  if (t.board === "Class 11 (CBSE / ISC / State)") return "Class 11 — Mathematics";
  if (t.board === "Class 12 Board Exam") return "Class 12 — Mathematics";
  if (t.board === "Class 9 Science (Physics)") return "Class 9 — Physics";
  if (t.board === "Class 9 Science (Chemistry)") return "Class 9 — Chemistry";
  if (t.board === "Class 10 Board Science (Physics)") return "Class 10 — Physics";
  if (t.board === "Class 10 Board Science (Chem)") return "Class 10 — Chemistry";
  if (t.board === "Class 10 Board Science (Bio)") return "Class 10 — Biology";
  if (t.board === "Digital SAT Math") return "Digital SAT Math";
  if (t.board === "AP Calculus AB/BC") return "AP Calculus AB/BC";
  if (t.board === "AP Statistics") return "AP Statistics";
  return "Quant, Business & Finance";
}

function createStudio(config) {
  const combo = document.getElementById(config.comboId);
  if (!combo) return;

  const state = {
    track: "all",
    subject: "all",
    topicId: "mixed",
    mode: "quiz",
    seed: 0,
    checked: 0,
    correct: 0,
  };

  const subjectSelect = config.subjectId ? document.getElementById(config.subjectId) : null;
  const input = document.getElementById(config.inputId);
  const toggleBtn = document.getElementById(config.toggleId);
  const menu = document.getElementById(config.menuId);
  const countSelect = document.getElementById(config.countId);
  const levelSelect = document.getElementById(config.levelId);

  function getMarketTopics() {
    return TOPICS.filter((t) => config.allowedTracks.includes(t.track));
  }

  function getTrackTopics() {
    const all = getMarketTopics();
    return state.track === "all" ? all : all.filter((t) => t.track === state.track);
  }

  function getFilteredTopics() {
    const trackPool = getTrackTopics();
    return state.subject === "all" ? trackPool : trackPool.filter((t) => getSubjectName(t) === state.subject);
  }

  function populateSubjects() {
    if (!subjectSelect) return;
    const trackPool = getTrackTopics();
    const counts = new Map();
    trackPool.forEach((t) => {
      const subj = getSubjectName(t);
      counts.set(subj, (counts.get(subj) || 0) + 1);
    });
    const subjects = Array.from(counts.keys());
    subjectSelect.innerHTML = "";
    if (subjects.length > 1) {
      const allOpt = document.createElement("option");
      allOpt.value = "all";
      allOpt.textContent = `All Subjects (${trackPool.length} Topics)`;
      subjectSelect.appendChild(allOpt);
    }
    subjects.forEach((subj) => {
      const opt = document.createElement("option");
      opt.value = subj;
      opt.textContent = `${subj} (${counts.get(subj)})`;
      subjectSelect.appendChild(opt);
    });
    state.subject = subjects.length === 1 ? subjects[0] : "all";
    subjectSelect.value = state.subject;
  }

  function getLabel(topicId = state.topicId) {
    if (topicId === "mixed") {
      const poolLen = getFilteredTopics().length;
      if (state.subject !== "all") {
        return `${state.subject} — Mixed Set (${poolLen} Topics)`;
      }
      return `${config.mixedLabel} (${poolLen} Topics)`;
    }
    const found = TOPICS.find((t) => t.id === topicId);
    return found ? `${getSubjectName(found)} — ${found.name}` : config.mixedLabel;
  }

  function renderMenu(filterText = "") {
    const q = filterText.trim().toLowerCase();
    const stem = q.endsWith("s") && q.length > 3 ? q.slice(0, -1) : q;
    const pool = getFilteredTopics();
    const matches = pool.filter((t) => {
      if (!q) return true;
      const hay = `${t.name} ${t.board} ${getSubjectName(t)}`.toLowerCase();
      return hay.includes(q) || hay.includes(stem);
    });
    menu.innerHTML = "";

    if (!q) {
      const mixedOpt = document.createElement("button");
      mixedOpt.type = "button";
      mixedOpt.className = `combo-option${state.topicId === "mixed" ? " active" : ""}`;
      const mixedText = state.subject !== "all" ? `All ${state.subject} Topics` : config.mixedLabel;
      mixedOpt.innerHTML = `<span>${mixedText} (${pool.length} Topics)</span><small>Mixed</small>`;
      mixedOpt.addEventListener("click", () => selectTopic("mixed"));
      menu.appendChild(mixedOpt);
    }

    if (!matches.length) {
      menu.innerHTML = `<div class="combo-group-label">No matching topics found</div>`;
      return;
    }

    let lastSubj = "";
    matches.forEach((t) => {
      const subj = getSubjectName(t);
      if (state.subject === "all" && subj !== lastSubj) {
        lastSubj = subj;
        const grp = document.createElement("div");
        grp.className = "combo-group-label";
        grp.textContent = subj;
        menu.appendChild(grp);
      }
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = `combo-option${state.topicId === t.id ? " active" : ""}`;
      opt.textContent = t.name;
      opt.addEventListener("click", () => selectTopic(t.id));
      menu.appendChild(opt);
    });
  }

  function selectTopic(id) {
    state.topicId = id;
    input.value = "";
    input.placeholder = getLabel(id);
    menu.classList.add("hidden");
    generate(true);
  }

  function updateScore() {
    document.getElementById(config.checkedId).textContent = String(state.checked);
    document.getElementById(config.correctId).textContent = String(state.correct);
  }

  function pickDifficultyItem(topicObj, baseIdx) {
    const wantedLevel = levelSelect ? levelSelect.value : "all";
    if (wantedLevel === "all") return topicObj.generate(config.currencySymbol, baseIdx);
    // Probe variant offsets 0..3 to match requested exam rigor ("hard" vs "standard")
    for (let offset = 0; offset < 4; offset++) {
      const candidate = topicObj.generate(config.currencySymbol, baseIdx + offset);
      if ((candidate.level || "hard") === wantedLevel) return candidate;
    }
    return topicObj.generate(config.currencySymbol, baseIdx);
  }

  function generate(notify = false) {
    const count = parseInt(countSelect.value, 10) || 10;
    state.seed += 1;

    const pool = state.topicId !== "mixed" ? TOPICS.filter((t) => t.id === state.topicId) : getFilteredTopics();
    const activePool = pool.length ? pool : getMarketTopics();
    const orderedPool = state.topicId === "mixed" ? [...activePool].sort(() => Math.random() - 0.5) : activePool;
    const variantOrder = [0, 1, 2, 3].sort(() => Math.random() - 0.5);

    const title = getLabel(state.topicId);
    document.getElementById(config.quizTitleId).textContent = title;
    document.getElementById(config.paperTitleId).textContent = title;
    document.getElementById(config.paperTotalId).textContent = String(count);

    const qList = document.getElementById(config.paperQId);
    const aList = document.getElementById(config.paperAId);
    const cardsWrap = document.getElementById(config.quizCardsId);
    qList.innerHTML = "";
    aList.innerHTML = "";
    cardsWrap.innerHTML = "";
    state.checked = 0;
    state.correct = 0;
    updateScore();

    for (let i = 0; i < count; i++) {
      const topicObj = orderedPool[i % orderedPool.length];
      const vIdx = variantOrder[(i + state.seed) % variantOrder.length];
      const item = pickDifficultyItem(topicObj, vIdx);
      const pattern = item.pattern || "Exam Pattern";

      const qLi = document.createElement("li");
      qLi.innerHTML = `<span class="muted">[${pattern}]</span> `;
      qLi.appendChild(document.createTextNode(item.q));
      qList.appendChild(qLi);

      const aLi = document.createElement("li");
      aLi.innerHTML = buildStepwiseHtml(item);
      aList.appendChild(aLi);

      const card = document.createElement("div");
      card.className = "quiz-card";
      card.innerHTML = `
        <div class="quiz-card-meta">
          <span>Q${i + 1} &bull; ${topicObj.name.split("(")[0].trim()}</span>
          <span class="pattern-badge"></span>
        </div>
        <p class="quiz-card-q"></p>
        <div class="quiz-card-input-row">
          <input type="text" placeholder="Enter answer..." aria-label="Answer for question ${i + 1}" />
          <button type="button" class="btn btn-primary btn-sm">Check</button>
        </div>
        <div class="mini-actions-row">
          <button type="button" class="btn btn-outline btn-sm sol-toggle-btn">Step-by-Step Solution</button>
          <span class="quiz-card-status muted"></span>
        </div>
        <div class="quiz-card-sol hidden"></div>
      `;
      card.querySelector(".pattern-badge").textContent = pattern;
      card.querySelector(".quiz-card-q").textContent = item.q;
      const solEl = card.querySelector(".quiz-card-sol");
      solEl.innerHTML = buildStepwiseHtml(item);

      let scored = false;
      const ansInput = card.querySelector("input");
      const statusEl = card.querySelector(".quiz-card-status");

      card.querySelector(".quiz-card-input-row button").addEventListener("click", () => {
        const ok = isAnswerMatch(ansInput.value, item);
        card.classList.remove("is-correct", "is-wrong");
        card.classList.add(ok ? "is-correct" : "is-wrong");
        statusEl.textContent = ok ? "Correct!" : `Expected: ${item.answer}`;
        solEl.classList.remove("hidden");
        if (!scored) {
          scored = true;
          state.checked++;
          if (ok) state.correct++;
          updateScore();
        }
      });

      card.querySelector(".sol-toggle-btn").addEventListener("click", () => solEl.classList.toggle("hidden"));
      cardsWrap.appendChild(card);
    }

    if (notify) showToast(`Generated ${count} fresh exam-rigor questions.`);
  }

  document.querySelectorAll(`#${config.pillsId} .pill-btn`).forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(`#${config.pillsId} .pill-btn`).forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.track = btn.dataset.track;
      populateSubjects();
      state.topicId = "mixed";
      input.value = "";
      input.placeholder = getLabel("mixed");
      renderMenu("");
      generate(false);
    });
  });

  if (subjectSelect) {
    subjectSelect.addEventListener("change", () => {
      state.subject = subjectSelect.value;
      state.topicId = "mixed";
      input.value = "";
      input.placeholder = getLabel("mixed");
      renderMenu("");
      generate(true);
    });
  }

  input.addEventListener("focus", () => { renderMenu(input.value); menu.classList.remove("hidden"); });
  input.addEventListener("input", () => { renderMenu(input.value); menu.classList.remove("hidden"); });
  toggleBtn.addEventListener("click", () => {
    const isHidden = menu.classList.contains("hidden");
    if (isHidden) { renderMenu(input.value); menu.classList.remove("hidden"); input.focus(); }
    else menu.classList.add("hidden");
  });
  document.addEventListener("click", (e) => { if (!combo.contains(e.target)) menu.classList.add("hidden"); });

  document.querySelectorAll(`.mode-btn[data-studio="${config.studioKey}"]`).forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(`.mode-btn[data-studio="${config.studioKey}"]`).forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.mode = btn.dataset.mode;
      document.getElementById(config.quizViewId).classList.toggle("hidden", state.mode !== "quiz");
      document.getElementById(config.paperViewId).classList.toggle("hidden", state.mode !== "paper");
    });
  });

  countSelect.addEventListener("change", () => generate(true));
  if (levelSelect) levelSelect.addEventListener("change", () => generate(true));
  document.getElementById(config.genBtnId).addEventListener("click", () => generate(true));
  document.getElementById(config.keyBtnId).addEventListener("click", () => {
    document.getElementById(config.paperAnswersWrapId).classList.toggle("hidden");
  });
  document.getElementById(config.printBtnId).addEventListener("click", () => window.print());

  populateSubjects();
  input.placeholder = getLabel("mixed");
  renderMenu("");
  generate(false);
}

// --- Calculators (calculators.html) ---
document.querySelectorAll(".tabs").forEach((tabGroup) => {
  const buttons = tabGroup.querySelectorAll(".tab-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = tabGroup.parentElement;
      buttons.forEach((b) => b.classList.remove("active"));
      parent.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });
});

function simulatePayoff(principal, monthlyRate, basePayment, extraPayment) {
  let balance = principal, months = 0, totalInterest = 0;
  while (balance > 0.01 && months < 1200) {
    const interest = balance * monthlyRate;
    let pp = basePayment + extraPayment - interest;
    if (pp <= 0) break;
    if (pp > balance) pp = balance;
    totalInterest += interest;
    balance -= pp;
    months++;
  }
  return { months, totalInterest };
}

function runMortgageCalc(prefix, currency) {
  const el = document.getElementById(`${prefix}-loan-amount`);
  if (!el) return;
  const P = parseFloat(el.value) || 0;
  const r = (parseFloat(document.getElementById(`${prefix}-interest-rate`).value) || 0) / 100 / 12;
  const n = (parseInt(document.getElementById(`${prefix}-loan-term`).value, 10) || 20) * 12;
  const extra = parseFloat(document.getElementById(`${prefix}-extra-payment`).value) || 0;

  const mp = r === 0 ? P / n : (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
  const std = simulatePayoff(P, r, mp, 0);
  const acc = simulatePayoff(P, r, mp, extra);
  const saved = Math.max(0, std.totalInterest - acc.totalInterest);
  const mos = Math.max(0, std.months - acc.months);

  document.getElementById(`${prefix}-res-monthly`).textContent = formatMoney(mp, currency);
  document.getElementById(`${prefix}-res-std-interest`).textContent = formatMoney(std.totalInterest, currency);
  document.getElementById(`${prefix}-res-saved`).textContent = formatMoney(saved, currency);
  document.getElementById(`${prefix}-res-time-saved`).textContent = `${Math.floor(mos / 12)} yrs ${mos % 12} mos`;
}

function runCompoundCalc(prefix, currency) {
  const el = document.getElementById(`${prefix}-comp-initial`);
  if (!el) return;
  const init = parseFloat(el.value) || 0;
  const m = parseFloat(document.getElementById(`${prefix}-comp-monthly`).value) || 0;
  const r = (parseFloat(document.getElementById(`${prefix}-comp-rate`).value) || 0) / 100 / 12;
  const n = (parseInt(document.getElementById(`${prefix}-comp-years`).value, 10) || 1) * 12;

  const prin = init + m * n;
  const fv = r === 0 ? prin : init * Math.pow(1 + r, n) + m * ((Math.pow(1 + r, n) - 1) / r);

  document.getElementById(`${prefix}-res-comp-total`).textContent = formatMoney(fv, currency);
  document.getElementById(`${prefix}-res-comp-principal`).textContent = formatMoney(prin, currency);
  document.getElementById(`${prefix}-res-comp-interest`).textContent = formatMoney(Math.max(0, fv - prin), currency);
  document.getElementById(`${prefix}-res-comp-multiple`).textContent = `${prin > 0 ? (fv / prin).toFixed(2) : "1.00"}x`;
}

function calculateSAT() {
  const el = document.getElementById("us-sat-m1");
  if (!el) return;
  const m1 = Math.min(22, Math.max(0, parseInt(el.value, 10) || 0));
  const m2 = Math.min(22, Math.max(0, parseInt(document.getElementById("us-sat-m2").value, 10) || 0));
  const routing = document.getElementById("us-sat-routing").value;
  const raw = m1 + m2;
  let score = routing === "hard" ? Math.round(200 + m1 * 12.5 + m2 * 14.77) : Math.min(620, Math.round(200 + (raw / 44) * 420));
  score = Math.min(800, Math.max(200, Math.round(score / 10) * 10));
  let tier = "Developing";
  if (score >= 740) tier = "Elite (Top 2–3%)";
  else if (score >= 660) tier = "Competitive (Top 10%)";
  else if (score >= 560) tier = "Above US Average";
  document.getElementById("us-res-sat-score").textContent = `${score} / 800`;
  document.getElementById("us-res-sat-acc").textContent = `${raw} / 44 (${Math.round((raw / 44) * 100)}%)`;
  document.getElementById("us-res-sat-tier").textContent = tier;
}

function calculateBoardMarks() {
  const el = document.getElementById("bm-math");
  if (!el) return;
  const sum4 = ["bm-math", "bm-s2", "bm-s3", "bm-s4"].reduce(
    (s, id) => s + Math.min(100, Math.max(0, parseFloat(document.getElementById(id).value) || 0)),
    0
  );
  const target = Math.min(100, Math.max(33, parseFloat(document.getElementById("bm-target").value) || 90));
  const needed = Math.ceil(target * 5 - sum4);
  const maxPct = ((sum4 + 100) / 5).toFixed(1);
  document.getElementById("res-bm-4sum").textContent = `${sum4} / 400`;
  document.getElementById("res-bm-avg").textContent = `${(sum4 / 4).toFixed(1)}%`;
  document.getElementById("res-bm-needed").textContent =
    needed <= 0 ? "Target already secured!" : needed <= 100 ? `${needed} / 100` : `${needed} (Max ${maxPct}%)`;
  document.getElementById("res-bm-max").textContent = `${maxPct}%`;
}

function calculateRefinance() {
  const el = document.getElementById("refi-bal");
  if (!el) return;
  const P = parseFloat(el.value) || 0;
  const rOld = (parseFloat(document.getElementById("refi-old-rate").value) || 0) / 100 / 12;
  const rNew = (parseFloat(document.getElementById("refi-new-rate").value) || 0) / 100 / 12;
  const n = (parseInt(document.getElementById("refi-years").value, 10) || 25) * 12;
  const costs = parseFloat(document.getElementById("refi-costs").value) || 0;

  const pmtOld = rOld === 0 ? P / n : (P * (rOld * Math.pow(1 + rOld, n))) / (Math.pow(1 + rOld, n) - 1);
  const pmtNew = rNew === 0 ? P / n : (P * (rNew * Math.pow(1 + rNew, n))) / (Math.pow(1 + rNew, n) - 1);
  const mSave = pmtOld - pmtNew;
  const breakEven = mSave > 0 ? Math.ceil(costs / mSave) : null;
  const netLife = mSave * n - costs;

  document.getElementById("res-refi-pmt").textContent = `${formatMoney(pmtOld, "USD")} → ${formatMoney(pmtNew, "USD")}`;
  document.getElementById("res-refi-monthly-save").textContent = `${formatMoney(mSave, "USD")}/mo`;
  document.getElementById("res-refi-breakeven").textContent = breakEven ? `${breakEven} months (${(breakEven / 12).toFixed(1)} yrs)` : "No savings";
  document.getElementById("res-refi-net").textContent = formatMoney(netLife, "USD");
}

function calculateRothVsTrad() {
  const el = document.getElementById("roth-amt");
  if (!el) return;
  const annual = parseFloat(el.value) || 0;
  const tNow = (parseFloat(document.getElementById("roth-tax-now").value) || 0) / 100;
  const tRet = (parseFloat(document.getElementById("roth-tax-ret").value) || 0) / 100;
  const r = (parseFloat(document.getElementById("roth-rate").value) || 0) / 100;
  const yrs = parseInt(document.getElementById("roth-years").value, 10) || 25;

  const fvFactor = r === 0 ? yrs : ((Math.pow(1 + r, yrs) - 1) / r) * (1 + r);
  const tradNet = annual * fvFactor * (1 - tRet);
  const rothNet = annual * (1 - tNow) * fvFactor;
  const diff = Math.abs(rothNet - tradNet);
  const winner = Math.abs(rothNet - tradNet) < 1 ? "Equal" : rothNet > tradNet ? "Roth leads" : "Pre-Tax leads";

  document.getElementById("res-roth-trad").textContent = formatMoney(tradNet, "USD");
  document.getElementById("res-roth-val").textContent = formatMoney(rothNet, "USD");
  document.getElementById("res-roth-diff").textContent = `${winner} by ${formatMoney(diff, "USD")}`;
}

function calculatePPF() {
  const el = document.getElementById("ppf-deposit");
  if (!el) return;
  const dep = Math.min(150000, Math.max(500, parseFloat(el.value) || 0));
  const r = (parseFloat(document.getElementById("ppf-rate").value) || 0) / 100;
  const yrs = parseInt(document.getElementById("ppf-years").value, 10) || 15;

  let bal = 0;
  for (let y = 0; y < yrs; y++) {
    bal = (bal + dep) * (1 + r);
  }
  const invested = dep * yrs;
  document.getElementById("res-ppf-maturity").textContent = formatMoney(bal, "INR");
  document.getElementById("res-ppf-invested").textContent = formatMoney(invested, "INR");
  document.getElementById("res-ppf-interest").textContent = formatMoney(Math.max(0, bal - invested), "INR");
}

function calculateSWP() {
  const el = document.getElementById("swp-corpus");
  if (!el) return;
  let bal = parseFloat(el.value) || 0;
  const wd = parseFloat(document.getElementById("swp-withdraw").value) || 0;
  const rMonthly = (parseFloat(document.getElementById("swp-rate").value) || 0) / 100 / 12;
  const totalMonths = (parseInt(document.getElementById("swp-years").value, 10) || 15) * 12;

  let withdrawn = 0;
  let monthsFunded = 0;
  for (let m = 0; m < totalMonths; m++) {
    bal = bal * (1 + rMonthly);
    if (bal >= wd) {
      bal -= wd;
      withdrawn += wd;
      monthsFunded++;
    } else {
      withdrawn += Math.max(0, bal);
      bal = 0;
      monthsFunded++;
      break;
    }
  }
  document.getElementById("res-swp-withdrawn").textContent = formatMoney(withdrawn, "INR");
  document.getElementById("res-swp-final").textContent = formatMoney(bal, "INR");
  document.getElementById("res-swp-status").textContent = `${Math.floor(monthsFunded / 12)} yrs ${monthsFunded % 12} mos`;
}

const usMortForm = document.getElementById("us-mortgage-form");
if (usMortForm) {
  usMortForm.addEventListener("submit", (e) => { e.preventDefault(); runMortgageCalc("us", "USD"); });
  document.getElementById("us-compound-form").addEventListener("submit", (e) => { e.preventDefault(); runCompoundCalc("us", "USD"); });
  document.getElementById("us-refi-form").addEventListener("submit", (e) => { e.preventDefault(); calculateRefinance(); });
  document.getElementById("us-roth-form").addEventListener("submit", (e) => { e.preventDefault(); calculateRothVsTrad(); });
  document.getElementById("us-sat-form").addEventListener("submit", (e) => { e.preventDefault(); calculateSAT(); });
  document.getElementById("in-emi-form").addEventListener("submit", (e) => { e.preventDefault(); runMortgageCalc("in", "INR"); });
  document.getElementById("in-sip-form").addEventListener("submit", (e) => { e.preventDefault(); runCompoundCalc("in", "INR"); });
  document.getElementById("in-board-form").addEventListener("submit", (e) => { e.preventDefault(); calculateBoardMarks(); });
  document.getElementById("in-ppf-form").addEventListener("submit", (e) => { e.preventDefault(); calculatePPF(); });
  document.getElementById("in-swp-form").addEventListener("submit", (e) => { e.preventDefault(); calculateSWP(); });

  runMortgageCalc("us", "USD");
  runCompoundCalc("us", "USD");
  calculateRefinance();
  calculateRothVsTrad();
  calculateSAT();
  calculateBoardMarks();
  runMortgageCalc("in", "INR");
  runCompoundCalc("in", "INR");
  calculatePPF();
  calculateSWP();
}

document.querySelectorAll(".copy-summary-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const map = {
      "us-mortgage": `US Mortgage — Monthly: ${document.getElementById("us-res-monthly").textContent}, Saved: ${document.getElementById("us-res-saved").textContent}`,
      "us-compound": `US 401(k) — Balance: ${document.getElementById("us-res-comp-total").textContent}`,
      "us-refi": `Refinance — Break-Even: ${document.getElementById("res-refi-breakeven").textContent}, Net: ${document.getElementById("res-refi-net").textContent}`,
      "us-roth": `Roth vs Pre-Tax — ${document.getElementById("res-roth-diff").textContent}`,
      "us-sat": `SAT Math — ${document.getElementById("us-res-sat-score").textContent}`,
      "in-board": `Board Avg: ${document.getElementById("res-bm-avg").textContent}, 5th Subject Needed: ${document.getElementById("res-bm-needed").textContent}`,
      "in-emi": `Home Loan EMI: ${document.getElementById("in-res-monthly").textContent}, Saved: ${document.getElementById("in-res-saved").textContent}`,
      "in-sip": `SIP Future Value: ${document.getElementById("in-res-comp-total").textContent}`,
      "in-ppf": `PPF Maturity: ${document.getElementById("res-ppf-maturity").textContent}`,
      "in-swp": `SWP Remaining: ${document.getElementById("res-swp-final").textContent} (${document.getElementById("res-swp-status").textContent})`,
    };
    const text = map[btn.dataset.source] || "";
    try { await navigator.clipboard.writeText(text); showToast("Summary copied."); } catch { showToast(text); }
  });
});

// --- Graph & Geometry Studio (10 Interactive Simulators + Live Readouts) ---
const GRAPH_MODES = {
  circle: {
    title: "Circle: <em>(x &minus; h)&sup2; + (y &minus; k)&sup2; = r&sup2;</em>",
    desc: "Inspect center, radius, shaded sector, chord length, and tangent line.",
    animSlider: "slider-d",
    sliders: [
      { label: "Center h", min: -4, max: 4, step: 0.5, val: 0 },
      { label: "Center k", min: -4, max: 4, step: 0.5, val: 0 },
      { label: "Radius r", min: 1, max: 5, step: 0.5, val: 3.5 },
      { label: "Sector Angle θ (°)", min: 15, max: 360, step: 15, val: 90 },
    ],
  },
  "lines-angles": {
    title: "Parallel Lines &amp; Transversal Angles",
    desc: "Visualize corresponding, alternate interior, and co-interior angle pairs summing to 180°.",
    animSlider: "slider-a",
    sliders: [
      { label: "Transversal Angle θ (°)", min: 25, max: 155, step: 5, val: 60 },
      { label: "Line Separation d", min: 1.5, max: 4.5, step: 0.5, val: 3 },
      null,
      null,
    ],
  },
  "triangle-general": {
    title: "General Triangle: Angles, Sides &amp; Centroid",
    desc: "Shift base and apex to explore scalene, isosceles, right, and obtuse triangles.",
    animSlider: "slider-c",
    sliders: [
      { label: "Base Length b", min: 2, max: 8, step: 0.5, val: 6 },
      { label: "Height h", min: 1.5, max: 5.5, step: 0.5, val: 4 },
      { label: "Apex Shift x", min: -4, max: 4, step: 0.5, val: 0 },
      null,
    ],
  },
  "triangle-trig": {
    title: "Right Triangle Trigonometry",
    desc: "Compute exact hypotenuse, sin θ, cos θ, tan θ, and area live.",
    animSlider: "slider-b",
    sliders: [
      { label: "Adjacent Base b", min: 1, max: 6, step: 0.5, val: 4 },
      { label: "Opposite Height a", min: 1, max: 5.5, step: 0.5, val: 3 },
      null,
      null,
    ],
  },
  quadrilateral: {
    title: "Quadrilaterals: Parallelogram, Rectangle &amp; Trapezoid",
    desc: "Adjust base, top width, height, and skew to inspect diagonals and interior angles summing to 360°.",
    animSlider: "slider-d",
    sliders: [
      { label: "Bottom Base b", min: 3, max: 8, step: 0.5, val: 6 },
      { label: "Top Side t", min: 2, max: 8, step: 0.5, val: 6 },
      { label: "Height h", min: 1.5, max: 5, step: 0.5, val: 3.5 },
      { label: "Top Horizontal Shift", min: -3, max: 3, step: 0.5, val: 1.5 },
    ],
  },
  polygon: {
    title: "Regular Polygon &amp; Circumcircle",
    desc: "Explore n-sided polygons inscribed in a circle of radius R with interior angles and apothem.",
    animSlider: "slider-b",
    sliders: [
      { label: "Sides n", min: 3, max: 12, step: 1, val: 6 },
      { label: "Circumradius R", min: 1.5, max: 5, step: 0.5, val: 4 },
      null,
      null,
    ],
  },
  ellipse: {
    title: "Conic Section: <em>x&sup2;/a&sup2; + y&sup2;/b&sup2; = 1</em>",
    desc: "Visualize semi-axes, foci (±c), eccentricity e, and latus rectum.",
    animSlider: "slider-a",
    sliders: [
      { label: "Semi-axis a", min: 1, max: 6.5, step: 0.5, val: 5 },
      { label: "Semi-axis b", min: 1, max: 5, step: 0.5, val: 3 },
      null,
      null,
    ],
  },
  hyperbola: {
    title: "Conic Section: <em>x&sup2;/a&sup2; &minus; y&sup2;/b&sup2; = 1</em>",
    desc: "Inspect transverse/conjugate axes, foci (±c), eccentricity e > 1, and dashed asymptotes.",
    animSlider: "slider-b",
    sliders: [
      { label: "Semi-transverse a", min: 1, max: 5, step: 0.5, val: 2.5 },
      { label: "Semi-conjugate b", min: 1, max: 5, step: 0.5, val: 2 },
      null,
      null,
    ],
  },
  quadratic: {
    title: "Conic Parabola: <em>y = ax&sup2; + bx + c</em>",
    desc: "Inspect vertex, focus, directrix, latus rectum, discriminant (&Delta;), and real roots.",
    animSlider: "slider-b",
    sliders: [
      { label: "Coefficient a", min: -3, max: 3, step: 0.5, val: 1 },
      { label: "Coefficient b", min: -6, max: 6, step: 0.5, val: 0 },
      { label: "Constant c", min: -5, max: 5, step: 0.5, val: -2 },
      null,
    ],
  },
  sine: {
    title: "Trigonometric Wave: <em>y = a sin(bx) + c</em>",
    desc: "Observe amplitude (a), angular frequency (b), period, and vertical shift (c).",
    animSlider: "slider-c",
    sliders: [
      { label: "Amplitude a", min: -3.5, max: 3.5, step: 0.5, val: 2 },
      { label: "Frequency b", min: -4, max: 4, step: 0.5, val: 1.5 },
      { label: "Vertical Shift c", min: -3, max: 3, step: 0.5, val: 0 },
      null,
    ],
  },
};

function setReadouts(rows) {
  for (let i = 1; i <= 5; i++) {
    const r = rows[i - 1];
    const rowEl = document.getElementById(`vis-row-${i}`);
    if (rowEl) rowEl.classList.toggle("hidden", !r);
    if (r) {
      document.getElementById(`vis-lbl-${i}`).textContent = r[0];
      document.getElementById(`vis-val-${i}`).textContent = r[1];
    }
  }
}

function configureModeSliders(mode) {
  const cfg = GRAPH_MODES[mode] || GRAPH_MODES.circle;
  document.getElementById("graph-eq-title").innerHTML = cfg.title;
  document.getElementById("graph-eq-desc").innerHTML = cfg.desc;
  const ids = ["a", "b", "c", "d"];
  ids.forEach((key, idx) => {
    const spec = cfg.sliders[idx];
    const wrap = document.getElementById(`wrap-slider-${key}`);
    const input = document.getElementById(`slider-${key}`);
    if (!spec) {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");
    document.getElementById(`lbl-slider-${key}`).textContent = spec.label;
    input.min = spec.min;
    input.max = spec.max;
    input.step = spec.step;
    input.value = spec.val;
  });
}

function drawGraph() {
  const canvas = document.getElementById("math-canvas");
  if (!canvas) return;
  const mode = document.getElementById("graph-mode").value;
  const a = parseFloat(document.getElementById("slider-a").value);
  const b = parseFloat(document.getElementById("slider-b").value);
  const c = parseFloat(document.getElementById("slider-c").value);
  const d = parseFloat(document.getElementById("slider-d").value);

  document.getElementById("val-a").textContent = a;
  document.getElementById("val-b").textContent = b;
  document.getElementById("val-c").textContent = c;
  document.getElementById("val-d").textContent = d;

  const isDark = document.documentElement.dataset.theme === "dark";
  const gridColor = isDark ? "#1e293b" : "#e2e8f0";
  const axisColor = isDark ? "#64748b" : "#64748b";
  const textColor = isDark ? "#cbd5e1" : "#475569";
  const strokeMain = isDark ? "#60a5fa" : "#2563eb";
  const strokeAccent = isDark ? "#34d399" : "#0f766e";
  const strokeWarn = "#f59e0b";

  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height, scale = 32, ox = w / 2, oy = h / 2;
  const toX = (x) => ox + x * scale;
  const toY = (y) => oy - y * scale;
  ctx.clearRect(0, 0, w, h);

  // Grid & Axes
  ctx.strokeStyle = gridColor; ctx.lineWidth = 1;
  for (let x = ox % scale; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = oy % scale; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.strokeStyle = axisColor; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();

  ctx.fillStyle = textColor; ctx.font = "11px sans-serif";
  for (let u = -7; u <= 7; u++) {
    if (u === 0) continue;
    const tx = ox + u * scale, ty = oy - u * scale;
    if (tx > 12 && tx < w - 16) ctx.fillText(String(u), tx - 4, oy + 14);
    if (ty > 14 && ty < h - 8) ctx.fillText(String(u), ox + 6, ty + 4);
  }

  const drawDot = (x, y, color = "#ef4444", label = "") => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2);
    ctx.fill();
    if (label) {
      ctx.fillStyle = textColor;
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(label, toX(x) + 8, toY(y) - 6);
    }
  };

  if (mode === "circle") {
    const ch = a, ck = b, r = c, deg = d;
    const rad = (deg * Math.PI) / 180;
    // Shaded sector
    ctx.fillStyle = isDark ? "rgba(52, 211, 153, 0.22)" : "rgba(15, 118, 110, 0.16)";
    ctx.beginPath();
    ctx.moveTo(toX(ch), toY(ck));
    ctx.arc(toX(ch), toY(ck), r * scale, 0, -rad, true);
    ctx.closePath();
    ctx.fill();
    // Circle outline
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(toX(ch), toY(ck), r * scale, 0, Math.PI * 2); ctx.stroke();
    // Chord
    const px = ch + r * Math.cos(rad), py = ck + r * Math.sin(rad);
    ctx.strokeStyle = strokeWarn; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(toX(ch + r), toY(ck)); ctx.lineTo(toX(px), toY(py)); ctx.stroke();
    // Tangent at (h+r, k)
    ctx.strokeStyle = strokeAccent; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(toX(ch + r), toY(ck - r - 1)); ctx.lineTo(toX(ch + r), toY(ck + r + 1)); ctx.stroke();
    ctx.setLineDash([]);
    drawDot(ch, ck, "#ef4444", `C(${ch},${ck})`);
    drawDot(px, py, strokeAccent);

    const hPart = ch === 0 ? "x²" : `(x ${ch > 0 ? "-" : "+"} ${Math.abs(ch)})²`;
    const kPart = ck === 0 ? "y²" : `(y ${ck > 0 ? "-" : "+"} ${Math.abs(ck)})²`;
    const area = Math.PI * r * r, circ = 2 * Math.PI * r;
    const secArea = (deg / 360) * area, arc = (deg / 360) * circ;
    const chord = 2 * r * Math.sin(rad / 2);
    setReadouts([
      ["Equation:", `${hPart} + ${kPart} = ${(r * r).toFixed(2)}`],
      ["Area / Circumference:", `${area.toFixed(2)} / ${circ.toFixed(2)}`],
      ["Sector Area / Arc:", `${secArea.toFixed(2)} / ${arc.toFixed(2)}`],
      ["Chord Length (θ):", `${chord.toFixed(2)} units`],
      ["Tangent at (h+r, k):", `x = ${(ch + r).toFixed(1)}`],
    ]);
    return;
  }

  if (mode === "lines-angles") {
    const deg = a, sep = b / 2;
    const rad = (deg * Math.PI) / 180;
    const slope = Math.abs(deg - 90) < 0.5 ? 999 : Math.tan(rad);
    // Two parallel lines y = sep and y = -sep
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(20, toY(sep)); ctx.lineTo(w - 20, toY(sep));
    ctx.moveTo(20, toY(-sep)); ctx.lineTo(w - 20, toY(-sep));
    ctx.stroke();
    // Transversal through origin at angle deg
    const dx = Math.abs(slope) > 50 ? 0 : 6 / slope;
    ctx.strokeStyle = strokeAccent; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(toX(-dx), toY(-6)); ctx.lineTo(toX(dx), toY(6)); ctx.stroke();
    // Highlighted acute/corresponding angles at intersections
    const xTop = Math.abs(slope) > 50 ? 0 : sep / slope;
    const xBot = -xTop;
    ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
    ctx.beginPath(); ctx.moveTo(toX(xTop), toY(sep)); ctx.arc(toX(xTop), toY(sep), 24, 0, -rad, true); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(toX(xBot), toY(-sep)); ctx.arc(toX(xBot), toY(-sep), 24, 0, -rad, true); ctx.closePath(); ctx.fill();
    drawDot(xTop, sep, strokeWarn, `${deg}°`);
    drawDot(xBot, -sep, strokeWarn, `${deg}°`);

    setReadouts([
      ["Angle & Supplement:", `${deg}° & ${180 - deg}° (Linear Pair)`],
      ["Corresponding / Alt Int:", `Both equal ${deg}°`],
      ["Co-Interior Angles Sum:", `${deg}° + ${180 - deg}° = 180°`],
      ["Vertically Opposite:", `${deg}° = ${deg}°`],
      ["Transversal Slope:", Math.abs(slope) > 50 ? "Undefined (90°)" : slope.toFixed(2)],
    ]);
    return;
  }

  if (mode === "triangle-general") {
    const base = a, height = b, shift = c;
    const Ax = -base / 2, Ay = -height / 2;
    const Bx = base / 2, By = -height / 2;
    const Cx = shift, Cy = height / 2;
    ctx.fillStyle = isDark ? "rgba(37, 99, 235, 0.18)" : "rgba(37, 99, 235, 0.1)";
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(toX(Ax), toY(Ay)); ctx.lineTo(toX(Bx), toY(By)); ctx.lineTo(toX(Cx), toY(Cy)); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Altitude dashed line
    ctx.strokeStyle = strokeAccent; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(toX(Cx), toY(Cy)); ctx.lineTo(toX(Cx), toY(Ay)); ctx.stroke();
    ctx.setLineDash([]);
    // Centroid G
    const gx = (Ax + Bx + Cx) / 3, gy = (Ay + By + Cy) / 3;
    drawDot(Ax, Ay, strokeMain, "A");
    drawDot(Bx, By, strokeMain, "B");
    drawDot(Cx, Cy, strokeMain, "C");
    drawDot(gx, gy, "#ef4444", "G");

    const sideA = Math.hypot(Bx - Cx, By - Cy); // BC
    const sideB = Math.hypot(Ax - Cx, Ay - Cy); // AC
    const sideC = base; // AB
    const angA = (Math.acos(Math.min(1, Math.max(-1, (sideB * sideB + sideC * sideC - sideA * sideA) / (2 * sideB * sideC)))) * 180) / Math.PI;
    const angB = (Math.acos(Math.min(1, Math.max(-1, (sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC)))) * 180) / Math.PI;
    const angC = 180 - angA - angB;
    const maxAng = Math.max(angA, angB, angC);
    const angType = Math.abs(maxAng - 90) < 1 ? "Right" : maxAng > 90 ? "Obtuse" : "Acute";
    const sideType = Math.abs(sideA - sideB) < 0.05 && Math.abs(sideB - sideC) < 0.05 ? "Equilateral" : (Math.abs(sideA - sideB) < 0.05 || Math.abs(sideB - sideC) < 0.05 || Math.abs(sideA - sideC) < 0.05) ? "Isosceles" : "Scalene";

    setReadouts([
      ["Sides (AB, BC, AC):", `${sideC.toFixed(2)}, ${sideA.toFixed(2)}, ${sideB.toFixed(2)}`],
      ["Angles (A, B, C):", `${angA.toFixed(1)}°, ${angB.toFixed(1)}°, ${angC.toFixed(1)}°`],
      ["Classification:", `${angType} ${sideType}`],
      ["Area & Perimeter:", `${(0.5 * base * height).toFixed(2)} sq / ${(sideA + sideB + sideC).toFixed(2)}`],
      ["Centroid G:", `(${gx.toFixed(2)}, ${gy.toFixed(2)})`],
    ]);
    return;
  }

  if (mode === "triangle-trig") {
    const base = a, height = b;
    const x0 = -base / 2, y0 = -height / 2;
    ctx.fillStyle = isDark ? "rgba(15, 118, 110, 0.2)" : "rgba(15, 118, 110, 0.12)";
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(toX(x0), toY(y0));
    ctx.lineTo(toX(x0 + base), toY(y0));
    ctx.lineTo(toX(x0 + base), toY(y0 + height));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Right angle box
    ctx.strokeStyle = strokeAccent; ctx.lineWidth = 1.5;
    ctx.strokeRect(toX(x0 + base) - 14, toY(y0) - 14, 14, 14);
    drawDot(x0, y0, strokeWarn, "θ");

    const hyp = Math.hypot(base, height);
    const deg = (Math.atan2(height, base) * 180) / Math.PI;
    setReadouts([
      ["Hypotenuse √(a²+b²):", `${hyp.toFixed(2)} units`],
      ["Angle θ:", `${deg.toFixed(1)}°`],
      ["sin θ / cos θ:", `${(height / hyp).toFixed(3)} / ${(base / hyp).toFixed(3)}`],
      ["tan θ (Height/Base):", `${(height / base).toFixed(3)}`],
      ["Area & Perimeter:", `${(0.5 * base * height).toFixed(2)} / ${(base + height + hyp).toFixed(2)}`],
    ]);
    return;
  }

  if (mode === "quadrilateral") {
    const bBot = a, bTop = b, height = c, shift = d;
    const Ax = -bBot / 2, Ay = -height / 2;
    const Bx = bBot / 2, By = -height / 2;
    const Dx = -bTop / 2 + shift, Dy = height / 2;
    const Cx = bTop / 2 + shift, Cy = height / 2;
    ctx.fillStyle = isDark ? "rgba(37, 99, 235, 0.18)" : "rgba(37, 99, 235, 0.1)";
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(toX(Ax), toY(Ay)); ctx.lineTo(toX(Bx), toY(By));
    ctx.lineTo(toX(Cx), toY(Cy)); ctx.lineTo(toX(Dx), toY(Dy));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Diagonals
    ctx.strokeStyle = strokeWarn; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(toX(Ax), toY(Ay)); ctx.lineTo(toX(Cx), toY(Cy));
    ctx.moveTo(toX(Bx), toY(By)); ctx.lineTo(toX(Dx), toY(Dy));
    ctx.stroke(); ctx.setLineDash([]);
    drawDot(Ax, Ay, strokeMain, "A"); drawDot(Bx, By, strokeMain, "B");
    drawDot(Cx, Cy, strokeMain, "C"); drawDot(Dx, Dy, strokeMain, "D");

    const leftSide = Math.hypot(Dx - Ax, Dy - Ay);
    const rightSide = Math.hypot(Cx - Bx, Cy - By);
    const diag1 = Math.hypot(Cx - Ax, Cy - Ay);
    const diag2 = Math.hypot(Dx - Bx, Dy - By);
    const area = 0.5 * (bBot + bTop) * height;
    const perim = bBot + bTop + leftSide + rightSide;
    let qType = "Trapezoid";
    if (Math.abs(bBot - bTop) < 0.05) {
      if (Math.abs(shift) < 0.05) qType = Math.abs(bBot - height) < 0.05 ? "Square" : "Rectangle";
      else qType = Math.abs(bBot - leftSide) < 0.05 ? "Rhombus" : "Parallelogram";
    }
    const angA = (Math.atan2(Dy - Ay, Dx - Ax) * 180) / Math.PI;
    const angB = (Math.atan2(Cy - By, Bx - Cx) * 180) / Math.PI;
    setReadouts([
      ["Shape Type:", qType],
      ["Area ½(b₁+b₂)h:", `${area.toFixed(2)} sq. units`],
      ["Perimeter:", `${perim.toFixed(2)} units`],
      ["Diagonals (AC, BD):", `${diag1.toFixed(2)}, ${diag2.toFixed(2)}`],
      ["Base Angles (∠A, ∠B):", `${angA.toFixed(1)}°, ${angB.toFixed(1)}° (Sum=360°)`],
    ]);
    return;
  }

  if (mode === "polygon") {
    const n = Math.round(a), R = b;
    // Circumcircle
    ctx.strokeStyle = strokeAccent; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ox, oy, R * scale, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    // Polygon
    ctx.fillStyle = isDark ? "rgba(37, 99, 235, 0.2)" : "rgba(37, 99, 235, 0.12)";
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = (i * 2 * Math.PI) / n - Math.PI / 2;
      const px = R * Math.cos(ang), py = R * Math.sin(ang);
      if (i === 0) ctx.moveTo(toX(px), toY(py)); else ctx.lineTo(toX(px), toY(py));
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Apothem line
    const apothem = R * Math.cos(Math.PI / n);
    const side = 2 * R * Math.sin(Math.PI / n);
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, toY(-apothem)); ctx.stroke();
    drawDot(0, 0, "#ef4444", "O");

    const interior = ((n - 2) * 180) / n;
    const area = 0.5 * n * R * R * Math.sin((2 * Math.PI) / n);
    setReadouts([
      ["Side Length s:", `${side.toFixed(2)} units`],
      ["Interior / Exterior ∠:", `${interior.toFixed(1)}° / ${(360 / n).toFixed(1)}°`],
      ["Sum of Interior Angles:", `${(n - 2) * 180}°`],
      ["Apothem (inradius):", `${apothem.toFixed(2)} units`],
      ["Area & Perimeter:", `${area.toFixed(2)} / ${(n * side).toFixed(2)}`],
    ]);
    return;
  }

  if (mode === "ellipse") {
    const ea = a, eb = b;
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(ox, oy, ea * scale, eb * scale, 0, 0, Math.PI * 2); ctx.stroke();
    const major = Math.max(ea, eb), minor = Math.min(ea, eb);
    const fc = Math.sqrt(Math.max(0, major * major - minor * minor));
    const ecc = fc / major;
    const lr = (2 * minor * minor) / major;
    if (ea >= eb) {
      drawDot(-fc, 0, "#ef4444", "F₁"); drawDot(fc, 0, "#ef4444", "F₂");
    } else {
      drawDot(0, -fc, "#ef4444", "F₁"); drawDot(0, fc, "#ef4444", "F₂");
    }
    setReadouts([
      ["Equation:", `x²/${(ea * ea).toFixed(2)} + y²/${(eb * eb).toFixed(2)} = 1`],
      ["Major / Minor Axes:", `${(2 * major).toFixed(1)} / ${(2 * minor).toFixed(1)}`],
      ["Foci:", ea >= eb ? `(±${fc.toFixed(2)}, 0)` : `(0, ±${fc.toFixed(2)})`],
      ["Eccentricity (e = c/a):", `${ecc.toFixed(3)}`],
      ["Latus Rectum / Area:", `${lr.toFixed(2)} / ${(Math.PI * ea * eb).toFixed(2)}`],
    ]);
    return;
  }

  if (mode === "hyperbola") {
    const ha = a, hb = b;
    // Asymptotes y = ±(b/a)x
    ctx.strokeStyle = strokeAccent; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(toX(-8), toY((-hb / ha) * -8)); ctx.lineTo(toX(8), toY((-hb / ha) * 8));
    ctx.moveTo(toX(-8), toY((hb / ha) * -8)); ctx.lineTo(toX(8), toY((hb / ha) * 8));
    ctx.stroke(); ctx.setLineDash([]);
    // Hyperbola branches x = ±a cosh(t), y = b sinh(t)
    ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      for (let t = -2.2; t <= 2.2; t += 0.08) {
        const x = dir * ha * Math.cosh(t), y = hb * Math.sinh(t);
        if (t === -2.2) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();
    });
    const fc = Math.hypot(ha, hb), ecc = fc / ha, lr = (2 * hb * hb) / ha;
    drawDot(-ha, 0, strokeMain, "V₁"); drawDot(ha, 0, strokeMain, "V₂");
    drawDot(-fc, 0, "#ef4444", "F₁"); drawDot(fc, 0, "#ef4444", "F₂");
    setReadouts([
      ["Equation:", `x²/${(ha * ha).toFixed(2)} − y²/${(hb * hb).toFixed(2)} = 1`],
      ["Vertices & Foci:", `(±${ha.toFixed(1)}, 0) & (±${fc.toFixed(2)}, 0)`],
      ["Eccentricity (e = c/a):", `${ecc.toFixed(3)} (> 1)`],
      ["Asymptotes:", `y = ±${(hb / ha).toFixed(2)}x`],
      ["Latus Rectum (2b²/a):", `${lr.toFixed(2)} units`],
    ]);
    return;
  }

  // Quadratic Parabola or Sine Wave
  ctx.strokeStyle = strokeMain; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let px = 0; px <= w; px++) {
    const x = (px - ox) / scale;
    const y = mode === "quadratic" ? a * x * x + b * x + c : a * Math.sin(b * x) + c;
    const py = oy - y * scale;
    if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  if (mode === "sine") {
    setReadouts([
      ["Amplitude |a|:", Math.abs(a).toFixed(2)],
      ["Period (2π / |b|):", b === 0 ? "Constant" : ((2 * Math.PI) / Math.abs(b)).toFixed(2)],
      ["Range [min, max]:", `[${(c - Math.abs(a)).toFixed(1)}, ${(c + Math.abs(a)).toFixed(1)}]`],
      ["Midline:", `y = ${c}`],
      null,
    ]);
    return;
  }

  const disc = b * b - 4 * a * c;
  if (a === 0) {
    setReadouts([
      ["Vertex:", "Linear (a = 0)"],
      ["Discriminant:", disc.toFixed(2)],
      ["Real Root:", b === 0 ? "None" : `x = ${(-c / b).toFixed(2)}`],
      null,
      null,
    ]);
    return;
  }
  const vx = -b / (2 * a), vy = a * vx * vx + b * vx + c;
  const pFocus = 1 / (4 * a);
  drawDot(vx, vy, "#ef4444", "V");
  drawDot(vx, vy + pFocus, strokeAccent, "F");
  let rootsStr = "No real roots";
  if (disc > 0) {
    const r1 = (-b - Math.sqrt(disc)) / (2 * a), r2 = (-b + Math.sqrt(disc)) / (2 * a);
    drawDot(r1, 0, strokeWarn); drawDot(r2, 0, strokeWarn);
    rootsStr = `x = ${r1.toFixed(2)}, ${r2.toFixed(2)}`;
  } else if (disc === 0) {
    drawDot(vx, 0, strokeWarn);
    rootsStr = `x = ${vx.toFixed(2)}`;
  }
  setReadouts([
    ["Vertex (h, k):", `(${vx.toFixed(2)}, ${vy.toFixed(2)})`],
    ["Focus & Directrix:", `(${vx.toFixed(2)}, ${(vy + pFocus).toFixed(2)}) | y=${(vy - pFocus).toFixed(2)}`],
    ["Latus Rectum |1/a|:", `${Math.abs(1 / a).toFixed(2)} units`],
    ["Discriminant (Δ):", disc.toFixed(2)],
    ["Real Roots:", rootsStr],
  ]);
}

const graphMode = document.getElementById("graph-mode");
let simTimer = null;
let simDir = 1;

function stopSimulation() {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
  const playBtn = document.getElementById("btn-sim-play");
  if (playBtn) playBtn.innerHTML = "&#9654; Play Simulation";
}

if (graphMode) {
  configureModeSliders(graphMode.value);
  graphMode.addEventListener("change", () => {
    stopSimulation();
    configureModeSliders(graphMode.value);
    drawGraph();
  });
  ["slider-a", "slider-b", "slider-c", "slider-d"].forEach((id) => {
    document.getElementById(id).addEventListener("input", drawGraph);
  });
  const playBtn = document.getElementById("btn-sim-play");
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      if (simTimer) { stopSimulation(); return; }
      playBtn.innerHTML = "&#9646;&#9646; Pause";
      simTimer = setInterval(() => {
        const cfg = GRAPH_MODES[graphMode.value] || GRAPH_MODES.circle;
        const slider = document.getElementById(cfg.animSlider);
        const min = parseFloat(slider.min), max = parseFloat(slider.max), step = parseFloat(slider.step);
        let next = parseFloat(slider.value) + simDir * step;
        if (next >= max) { next = max; simDir = -1; }
        if (next <= min) { next = min; simDir = 1; }
        slider.value = next;
        drawGraph();
      }, 95);
    });
  }
  drawGraph();
}

// --- Persistent Cart & Modals (Shared across all pages) ---
function renderCart() {
  const countEl = document.getElementById("cart-count");
  if (countEl) countEl.textContent = String(cart.length);
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  if (!cart.length) {
    container.innerHTML = `<p class="muted">Your cart is empty. Visit the Store to add US ($) or India Board (₹) suites.</p>`;
    totalEl.textContent = "₹0 / $0";
    return;
  }

  let usdTotal = 0, inrTotal = 0;
  container.innerHTML = "";
  cart.forEach((id, idx) => {
    const p = PRODUCTS[id];
    if (!p) return;
    if (p.currency === "USD") usdTotal += p.price;
    else inrTotal += p.price;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `<div><div class="cart-item-title">${p.title}</div><div class="muted">${formatMoney(p.price, p.currency)}</div></div><button type="button" class="cart-remove-btn">Remove</button>`;
    row.querySelector(".cart-remove-btn").addEventListener("click", () => {
      cart.splice(idx, 1);
      saveCart();
      renderCart();
    });
    container.appendChild(row);
  });

  const parts = [];
  if (usdTotal > 0) parts.push(formatMoney(usdTotal, "USD"));
  if (inrTotal > 0) parts.push(formatMoney(inrTotal, "INR"));
  totalEl.textContent = parts.join(" + ");
}

const cartDrawer = document.getElementById("cart-drawer");
const openCart = () => cartDrawer && cartDrawer.classList.remove("hidden");
const closeCart = () => cartDrawer && cartDrawer.classList.add("hidden");
const openCartBtn = document.getElementById("open-cart-btn");
if (openCartBtn) {
  openCartBtn.addEventListener("click", openCart);
  document.getElementById("close-cart-btn").addEventListener("click", closeCart);
  document.getElementById("cart-backdrop").addEventListener("click", closeCart);
}

const modal = document.getElementById("app-modal");
function openModal(title, html) {
  if (!modal) return;
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  modal.classList.remove("hidden");
}
function closeModal() { if (modal) modal.classList.add("hidden"); }
if (modal) {
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", closeModal);
}

document.querySelectorAll(".add-cart-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.productId;
    if (!cart.includes(id)) cart.push(id);
    saveCart();
    renderCart();
    openCart();
    showToast("Added to cart.");
  });
});

document.querySelectorAll(".preview-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = PRODUCTS[btn.dataset.productId];
    if (!p) return;
    openModal(
      `Sample Preview — ${p.title}`,
      `<p class="muted">Included in this suite (${formatMoney(p.price, p.currency)}):</p>
       <ul class="check-list">${p.samples.map((s) => `<li>${s}</li>`).join("")}</ul>
       <button type="button" class="btn btn-primary full-width" id="modal-add-cart">Add to Cart (${formatMoney(p.price, p.currency)})</button>`
    );
    document.getElementById("modal-add-cart").addEventListener("click", () => {
      if (!cart.includes(btn.dataset.productId)) cart.push(btn.dataset.productId);
      saveCart();
      renderCart();
      closeModal();
      openCart();
    });
  });
});

const proceedBtn = document.getElementById("proceed-checkout-btn");
if (proceedBtn) {
  proceedBtn.addEventListener("click", () => {
    if (!cart.length) { showToast("Add an item first."); return; }
    if (PLATFORM_CONFIG.checkoutUrl) { window.open(PLATFORM_CONFIG.checkoutUrl, "_blank", "noopener"); return; }
    closeCart();
    openModal(
      "Complete Digital Order",
      `<p class="muted">Order Total: <strong>${document.getElementById("cart-total").textContent}</strong> (${cart.length} item${cart.length > 1 ? "s" : ""})</p>
       <ul class="check-list">${cart.map((id) => `<li>${PRODUCTS[id].title}</li>`).join("")}</ul>
       <form id="checkout-form" class="form-stack">
         <label>Delivery Email <input type="email" id="chk-email" placeholder="you@example.com" required /></label>
         <label class="checkbox-row"><input type="checkbox" required /><span>I accept the Digital Delivery Terms &amp; Refund Policy.</span></label>
         <button type="submit" class="btn btn-primary">Confirm Order</button>
       </form>`
    );
    document.getElementById("checkout-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("chk-email").value;
      cart = [];
      saveCart();
      renderCart();
      closeModal();
      showToast(`Order details prepared for ${email}.`);
    });
  });
}

// --- Store Market Tabs (store.html) ---
document.querySelectorAll(".store-filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".store-filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const m = btn.dataset.storeMarket;
    const usSec = document.getElementById("store-us-section");
    const inSec = document.getElementById("store-in-section");
    if (usSec) usSec.classList.toggle("hidden", m === "india");
    if (inSec) inSec.classList.toggle("hidden", m === "us");
  });
});

const LEGAL_POLICIES = {
  privacy: {
    title: "Privacy Policy (India DPDP Act & US COPPA/CCPA)",
    body: `<p class="muted">All calculators, quizzes, and PDF exports execute locally in your browser. Forms collect email addresses only with explicit 18+ or parent/guardian consent solely to reply or send requested resources.</p>`,
  },
  terms: {
    title: "Terms & IP Non-Affiliation Notice",
    body: `<p class="muted">Questions are algorithmically generated PYQ-style original templates aligned with public syllabi. ApexMath is independent and not affiliated with CBSE, CISCE, State Boards, or College Board.</p>`,
  },
  disclaimer: {
    title: "Financial & Exam Disclaimer",
    body: `<p class="muted">Calculators and spreadsheet models are strictly educational planning tools—not licensed financial, tax, or legal advice, and do not guarantee exam scores.</p>`,
  },
  refund: {
    title: "Digital Delivery & Refund Policy",
    body: `<p class="muted">Digital files are delivered electronically immediately after checkout. Corrupted or mismatched files qualify for free replacement or full refund within 14 days.</p>`,
  },
  grievance: {
    title: "Customer Support & Grievance Officer",
    body: `<p class="muted">Support and grievance requests are acknowledged within 48 hours under applicable e-commerce and consumer standards.</p>
           <p class="muted"><strong>Founder &amp; Grievance Officer:</strong> Himanshu<br/>
           <strong>Official Support Email:</strong> <a href="mailto:himanshuarya105@gmail.com">himanshuarya105@gmail.com</a></p>`,
  },
};

document.querySelectorAll(".policy-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = LEGAL_POLICIES[btn.dataset.policy];
    if (p) openModal(p.title, p.body);
  });
});

const inqForm = document.getElementById("inquiry-form");
if (inqForm) {
  inqForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("inq-name").value.trim();
    const email = document.getElementById("inq-email").value.trim();
    const service = document.getElementById("inq-service").value;
    const notes = document.getElementById("inq-notes").value.trim();
    const status = document.getElementById("inq-status");

    if (PLATFORM_CONFIG.web3formsKey) {
      try {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_key: PLATFORM_CONFIG.web3formsKey, name, email, service, message: notes }),
        });
      } catch {}
    }

    const mailSubject = encodeURIComponent(`ApexMath Consultation (${service}) — ${name}`);
    const mailBody = encodeURIComponent(`Name: ${name}\nReply Email: ${email}\nTrack: ${service}\n\nGoal/Details:\n${notes}`);
    status.innerHTML = `Details prepared for ${name}. <a href="mailto:${PLATFORM_CONFIG.contactEmail}?subject=${mailSubject}&body=${mailBody}">Send directly via your email app</a>.`;
    status.classList.remove("hidden");
    e.target.reset();
    showToast("Consultation request prepared.");
  });
}

const newsForm = document.getElementById("newsletter-form");
if (newsForm) {
  newsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("news-email").value.trim();
    const status = document.getElementById("news-status");
    const mailSubject = encodeURIComponent("Request: ApexMath Free Formula Quick-Sheet Pack");
    const mailBody = encodeURIComponent(`Please send the free Formula Quick-Sheet Pack to: ${email}`);
    status.innerHTML = `Queued for ${email}. <a href="mailto:${PLATFORM_CONFIG.contactEmail}?subject=${mailSubject}&body=${mailBody}">Send direct request via email app</a>.`;
    status.classList.remove("hidden");
    e.target.reset();
    showToast("Formula Pack request prepared.");
  });
}

// --- US Guided Doubt Solving & Walkthrough Ticket (us-prep.html) ---
const usDoubtForm = document.getElementById("us-doubt-form");
if (usDoubtForm) {
  usDoubtForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const subject = document.getElementById("doubt-subject").value;
    const format = document.getElementById("doubt-format").value;
    const email = document.getElementById("doubt-email").value.trim();
    const question = document.getElementById("doubt-question").value.trim();
    const status = document.getElementById("doubt-status");
    const ticketId = `AM-US-${Math.floor(1000 + Math.random() * 9000)}`;

    if (PLATFORM_CONFIG.web3formsKey) {
      try {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_key: PLATFORM_CONFIG.web3formsKey, ticketId, subject, format, email, message: question }),
        });
      } catch {}
    }

    const mailSubj = encodeURIComponent(`[${ticketId}] US Guided Walkthrough (${subject})`);
    const mailBody = encodeURIComponent(`Ticket: ${ticketId}\nSubject: ${subject}\nFormat: ${format}\nStudent Email: ${email}\n\nQuestion:\n${question}`);
    status.innerHTML = `Ticket <strong>${ticketId}</strong> prepared for ${escapeHtml(email)}. <a href="mailto:${PLATFORM_CONFIG.contactEmail}?subject=${mailSubj}&body=${mailBody}">Send question directly via email app</a>.`;
    status.classList.remove("hidden");
    e.target.reset();
    showToast(`Doubt ticket ${ticketId} created.`);
  });
}

// --- Initialize Studios If Present on Current Page ---
createStudio({
  studioKey: "us",
  allowedTracks: ["us", "global"],
  currencySymbol: "$",
  mixedLabel: "Mixed US SAT, AP & Finance Set",
  subjectId: "us-subject-select",
  comboId: "us-topic-combo",
  inputId: "us-topic-input",
  toggleId: "us-topic-toggle",
  menuId: "us-topic-menu",
  pillsId: "us-track-pills",
  countId: "us-ws-count",
  levelId: "us-ws-level",
  genBtnId: "us-btn-gen",
  keyBtnId: "us-btn-key",
  printBtnId: "us-btn-print",
  quizViewId: "us-quiz-view",
  paperViewId: "us-paper-view",
  quizTitleId: "us-quiz-title",
  paperTitleId: "us-paper-title",
  paperTotalId: "us-paper-total",
  paperQId: "us-paper-questions",
  paperAId: "us-paper-answers-list",
  paperAnswersWrapId: "us-paper-answers",
  quizCardsId: "us-quiz-cards",
  checkedId: "us-checked",
  correctId: "us-correct",
});

createStudio({
  studioKey: "in",
  allowedTracks: ["class9", "class10", "class11", "class12", "sci9", "sci10"],
  currencySymbol: "₹",
  mixedLabel: "Mixed Board Exam Paper",
  subjectId: "in-subject-select",
  comboId: "in-topic-combo",
  inputId: "in-topic-input",
  toggleId: "in-topic-toggle",
  menuId: "in-topic-menu",
  pillsId: "in-track-pills",
  countId: "in-ws-count",
  levelId: "in-ws-level",
  genBtnId: "in-btn-gen",
  keyBtnId: "in-btn-key",
  printBtnId: "in-btn-print",
  quizViewId: "in-quiz-view",
  paperViewId: "in-paper-view",
  quizTitleId: "in-quiz-title",
  paperTitleId: "in-paper-title",
  paperTotalId: "in-paper-total",
  paperQId: "in-paper-questions",
  paperAId: "in-paper-answers-list",
  paperAnswersWrapId: "in-paper-answers",
  quizCardsId: "in-quiz-cards",
  checkedId: "in-checked",
  correctId: "in-correct",
});

renderCart();

// --- Smooth Scroll Reveals Across All Pages ---
function initScrollReveals() {
  const targets = document.querySelectorAll(
    ".portal-card, .product-card, .card, .faq-item, .mission-showcase, .pillar-item, .cta-banner"
  );
  if (!targets.length) return;
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );
  targets.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add("is-visible");
    } else {
      el.style.transitionDelay = `${Math.min((idx % 4) * 55, 165)}ms`;
      el.classList.add("reveal-ready");
      io.observe(el);
    }
  });
}

initScrollReveals();

// --- Content Protection: Disable Right-Click, Copy & View-Source Shortcuts ---
function initContentProtection() {
  let lastNotice = 0;
  const notifyProtected = () => {
    const now = Date.now();
    if (now - lastNotice > 2500) {
      lastNotice = now;
      showToast("Content copying and right-click are disabled on ApexMath.");
    }
  };
  const isEditable = (el) =>
    el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);

  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    notifyProtected();
  });

  document.addEventListener("copy", (e) => {
    if (isEditable(e.target)) return;
    e.preventDefault();
    notifyProtected();
  });

  document.addEventListener("cut", (e) => {
    if (isEditable(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    if (e.target && e.target.tagName === "IMG") e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;
    if (ctrlOrMeta && !isEditable(e.target) && (key === "c" || key === "x" || key === "a" || key === "u" || key === "s")) {
      e.preventDefault();
      notifyProtected();
    }
  });
}

initContentProtection();
