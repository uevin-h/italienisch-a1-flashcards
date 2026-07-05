(function () {
  "use strict";

  const STORAGE_PROGRESS = "italianFlashcards.progress.v1";
  const STORAGE_SETTINGS = "italianFlashcards.settings.v1";

  const allCards = VOCAB_DATA;
  const cardById = new Map(allCards.map((c) => [c.id, c]));

  const categoryCounts = {};
  for (const c of allCards) {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  }

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  let progress = loadProgress();
  let settings = loadSettings();
  let baseOrder = [];
  let currentIndex = 0;
  let flipped = false;
  let showConj = false;

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PROGRESS)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress() {
    localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progress));
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_SETTINGS));
      if (saved && Array.isArray(saved.categories)) return saved;
    } catch (e) {
      /* ignore */
    }
    return { categories: CATEGORY_ORDER.slice(), mode: "all", shuffle: false };
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function recomputeBaseOrder() {
    let ids = allCards
      .filter((c) => settings.categories.includes(c.category))
      .map((c) => c.id);
    if (settings.shuffle) {
      ids = shuffle(ids);
    }
    baseOrder = ids;
  }

  function getCurrentDeck() {
    return baseOrder
      .filter((id) => settings.mode !== "practice" || progress[id] !== "known")
      .map((id) => cardById.get(id));
  }

  // ---------------------------------------------------------------------
  // DOM refs
  // ---------------------------------------------------------------------
  const el = {
    menuToggle: document.getElementById("menuToggle"),
    settingsPanel: document.getElementById("settingsPanel"),
    categoryList: document.getElementById("categoryList"),
    selectAllCats: document.getElementById("selectAllCats"),
    selectNoneCats: document.getElementById("selectNoneCats"),
    modeChips: document.querySelectorAll(".mode-chip"),
    shuffleToggle: document.getElementById("shuffleToggle"),
    resetProgress: document.getElementById("resetProgress"),
    deckPosition: document.getElementById("deckPosition"),
    deckCategory: document.getElementById("deckCategory"),
    progressBarFill: document.getElementById("progressBarFill"),
    cardStage: document.getElementById("cardStage"),
    flashcard: document.getElementById("flashcard"),
    cardCategoryTag: document.getElementById("cardCategoryTag"),
    cardCategoryTagBack: document.getElementById("cardCategoryTagBack"),
    cardFront: document.getElementById("cardFront"),
    cardBack: document.getElementById("cardBack"),
    cardNote: document.getElementById("cardNote"),
    conjugationButton: document.getElementById("conjugationButton"),
    conjugationTable: document.getElementById("conjugationTable"),
    emptyState: document.getElementById("emptyState"),
    practiceButton: document.getElementById("practiceButton"),
    knownButton: document.getElementById("knownButton"),
    prevButton: document.getElementById("prevButton"),
    nextButton: document.getElementById("nextButton"),
    shuffleButton: document.getElementById("shuffleButton"),
  };

  // ---------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------
  function renderCategoryChips() {
    el.categoryList.innerHTML = "";
    for (const cat of CATEGORY_ORDER) {
      const btn = document.createElement("button");
      btn.className = "chip" + (settings.categories.includes(cat) ? " active" : "");
      btn.textContent = `${cat} (${categoryCounts[cat] || 0})`;
      btn.addEventListener("click", () => toggleCategory(cat));
      el.categoryList.appendChild(btn);
    }
  }

  function toggleCategory(cat) {
    const idx = settings.categories.indexOf(cat);
    if (idx >= 0) {
      settings.categories.splice(idx, 1);
    } else {
      settings.categories.push(cat);
    }
    saveSettings();
    renderCategoryChips();
    recomputeBaseOrder();
    currentIndex = 0;
    flipped = false;
    showConj = false;
    render();
  }

  function updateModeChips() {
    el.modeChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.mode === settings.mode);
    });
  }

  function buildConjugationTable(conj) {
    const rows = [
      ["io", conj.io],
      ["tu", conj.tu],
      ["lui / lei", conj.luiLei],
      ["noi", conj.noi],
      ["voi", conj.voi],
      ["loro", conj.loro],
    ];
    const table = document.createElement("table");
    for (const [pronoun, form] of rows) {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.textContent = pronoun;
      const td2 = document.createElement("td");
      td2.textContent = form;
      tr.appendChild(td1);
      tr.appendChild(td2);
      table.appendChild(tr);
    }
    return table;
  }

  function render() {
    const deck = getCurrentDeck();

    if (deck.length === 0) {
      el.cardStage.classList.add("hidden");
      document.querySelector(".answer-buttons").classList.add("hidden");
      document.querySelector(".nav-row").classList.add("hidden");
      el.emptyState.classList.remove("hidden");
      el.deckPosition.textContent = "0 / 0";
      el.deckCategory.textContent = "";
      el.progressBarFill.style.width = "0%";
      return;
    }

    el.cardStage.classList.remove("hidden");
    document.querySelector(".answer-buttons").classList.remove("hidden");
    document.querySelector(".nav-row").classList.remove("hidden");
    el.emptyState.classList.add("hidden");

    if (currentIndex < 0) currentIndex = ((currentIndex % deck.length) + deck.length) % deck.length;
    if (currentIndex >= deck.length) currentIndex = currentIndex % deck.length;

    const card = deck[currentIndex];

    el.deckPosition.textContent = `${currentIndex + 1} / ${deck.length}`;
    el.deckCategory.textContent = card.category;

    const knownCount = deck.filter((c) => progress[c.id] === "known").length;
    el.progressBarFill.style.width = `${Math.round((knownCount / deck.length) * 100)}%`;

    el.cardCategoryTag.textContent = card.category;
    el.cardCategoryTagBack.textContent = card.category;
    el.cardFront.textContent = card.de;
    el.cardBack.textContent = card.it;
    el.cardNote.textContent = card.note || "";

    el.flashcard.classList.toggle("flipped", flipped);

    if (card.conj) {
      el.conjugationButton.classList.remove("hidden");
      el.conjugationButton.textContent = showConj
        ? "Konjugation ausblenden"
        : "Konjugation anzeigen (Presente)";
      el.conjugationTable.innerHTML = "";
      if (showConj) {
        el.conjugationTable.appendChild(buildConjugationTable(card.conj));
        el.conjugationTable.classList.remove("hidden");
      } else {
        el.conjugationTable.classList.add("hidden");
      }
    } else {
      el.conjugationButton.classList.add("hidden");
      el.conjugationTable.classList.add("hidden");
      el.conjugationTable.innerHTML = "";
    }
  }

  // ---------------------------------------------------------------------
  // Interactions
  // ---------------------------------------------------------------------
  function flipCard() {
    flipped = !flipped;
    if (!flipped) showConj = false;
    render();
  }

  function goPrev() {
    currentIndex -= 1;
    flipped = false;
    showConj = false;
    render();
  }

  function goNext() {
    currentIndex += 1;
    flipped = false;
    showConj = false;
    render();
  }

  function answer(status) {
    const deck = getCurrentDeck();
    const card = deck[currentIndex];
    if (!card) return;
    progress[card.id] = status;
    saveProgress();

    const removedFromView = settings.mode === "practice" && status === "known";
    if (!removedFromView) currentIndex += 1;
    flipped = false;
    showConj = false;
    render();
  }

  el.flashcard.addEventListener("click", flipCard);
  el.prevButton.addEventListener("click", goPrev);
  el.nextButton.addEventListener("click", goNext);
  el.practiceButton.addEventListener("click", () => answer("practice"));
  el.knownButton.addEventListener("click", () => answer("known"));

  el.conjugationButton.addEventListener("click", (e) => {
    e.stopPropagation();
    showConj = !showConj;
    render();
  });

  el.menuToggle.addEventListener("click", () => {
    el.settingsPanel.classList.toggle("hidden");
  });

  el.selectAllCats.addEventListener("click", () => {
    settings.categories = CATEGORY_ORDER.slice();
    saveSettings();
    renderCategoryChips();
    recomputeBaseOrder();
    currentIndex = 0;
    flipped = false;
    showConj = false;
    render();
  });

  el.selectNoneCats.addEventListener("click", () => {
    settings.categories = [];
    saveSettings();
    renderCategoryChips();
    recomputeBaseOrder();
    currentIndex = 0;
    flipped = false;
    showConj = false;
    render();
  });

  el.modeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      settings.mode = chip.dataset.mode;
      saveSettings();
      updateModeChips();
      currentIndex = 0;
      flipped = false;
      showConj = false;
      render();
    });
  });

  el.shuffleToggle.addEventListener("change", () => {
    settings.shuffle = el.shuffleToggle.checked;
    saveSettings();
    recomputeBaseOrder();
    currentIndex = 0;
    flipped = false;
    showConj = false;
    render();
  });

  el.shuffleButton.addEventListener("click", () => {
    settings.shuffle = true;
    el.shuffleToggle.checked = true;
    saveSettings();
    recomputeBaseOrder();
    currentIndex = 0;
    flipped = false;
    showConj = false;
    render();
  });

  el.resetProgress.addEventListener("click", () => {
    if (window.confirm("Gesamten Lernfortschritt wirklich zurücksetzen?")) {
      progress = {};
      saveProgress();
      currentIndex = 0;
      render();
    }
  });

  // ---------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------
  renderCategoryChips();
  updateModeChips();
  el.shuffleToggle.checked = settings.shuffle;
  recomputeBaseOrder();
  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        /* offline caching is a nice-to-have, ignore failures (e.g. file://) */
      });
    });
  }
})();
