const state = {
  allItems: [],
  remainingItems: [],
  results: [],
  userVotes: {},
  sessionId: "",
  activeView: "discover",
  cardStartTime: 0,
  history: [],
  pollingId: null
};

const elements = {
  deck: document.getElementById("deck"),
  emptyState: document.getElementById("emptyState"),
  progressText: document.getElementById("progressText"),
  yesButton: document.getElementById("yesButton"),
  noButton: document.getElementById("noButton"),
  undoButton: document.getElementById("undoButton"),
  resultsList: document.getElementById("resultsList"),
  matchesList: document.getElementById("matchesList"),
  sortSelect: document.getElementById("sortSelect"),
  analyticsText: document.getElementById("analyticsText"),
  deckHint: document.getElementById("deckHint"),
  resultsShortcut: document.getElementById("resultsShortcut"),
  emptyResultsButton: document.getElementById("emptyResultsButton"),
  refreshButton: document.getElementById("refreshButton"),
  tabs: Array.from(document.querySelectorAll(".tab")),
  panels: Array.from(document.querySelectorAll(".panel")),
  cardTemplate: document.getElementById("cardTemplate")
};

function createSessionId() {
  return `sess_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
}

function getSessionId() {
  const existing = window.localStorage.getItem("auction-xi-session-id");
  if (existing) {
    return existing;
  }

  const sessionId = createSessionId();
  window.localStorage.setItem("auction-xi-session-id", sessionId);
  return sessionId;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload;
}

async function loadInitialData() {
  const payload = await api(`/api/items?sessionId=${encodeURIComponent(state.sessionId)}`);
  state.allItems = payload.items;
  state.userVotes = payload.userVotes || {};
  state.remainingItems = payload.items.filter((item) => !state.userVotes[item.id]);
  state.history = [];
  renderDeck();
  renderProgress();
}

function setActiveView(view) {
  state.activeView = view;
  elements.panels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.view === view);
  });
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.target === view);
  });

  if (view === "results" || view === "matches") {
    refreshResults();
    startPolling();
  } else {
    stopPolling();
  }
}

function startPolling() {
  stopPolling();
  state.pollingId = window.setInterval(refreshResults, 10000);
}

function stopPolling() {
  if (state.pollingId) {
    window.clearInterval(state.pollingId);
    state.pollingId = null;
  }
}

function renderProgress() {
  const votedCount = Object.keys(state.userVotes).length;
  elements.progressText.textContent = `${votedCount} / ${state.allItems.length}`;
  elements.undoButton.disabled = state.history.length === 0;
}

function makeCard(item, preview = false) {
  const fragment = elements.cardTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".swipe-card");
  const image = fragment.querySelector(".card-image");
  const kicker = fragment.querySelector(".card-kicker");
  const title = fragment.querySelector(".card-title");
  const description = fragment.querySelector(".card-description");

  if (preview) {
    card.classList.add("preview");
  }

  card.dataset.itemId = item.id;
  image.src = item.image;
  image.alt = item.label;
  kicker.textContent = item.role;
  title.textContent = item.name;
  description.textContent = item.description;

  return card;
}

function renderDeck() {
  elements.deck.querySelectorAll(".swipe-card").forEach((card) => card.remove());

  if (state.remainingItems.length === 0) {
    elements.emptyState.classList.remove("hidden");
    elements.deckHint.textContent = "You finished your auction board.";
    return;
  }

  elements.emptyState.classList.add("hidden");
  elements.deckHint.textContent = "Swipe right to bid, left to pass, pull down for the market.";

  const [topItem, nextItem] = state.remainingItems;

  if (nextItem) {
    elements.deck.appendChild(makeCard(nextItem, true));
  }

  const activeCard = makeCard(topItem);
  elements.deck.appendChild(activeCard);
  attachSwipeHandlers(activeCard, topItem);
  state.cardStartTime = performance.now();
}

function applyCardTransform(card, offsetX, offsetY) {
  const rotation = offsetX / 14;
  card.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${rotation}deg)`;

  const yesBadge = card.querySelector(".badge-yes");
  const noBadge = card.querySelector(".badge-no");
  yesBadge.style.opacity = String(Math.max(0, offsetX / 90));
  noBadge.style.opacity = String(Math.max(0, -offsetX / 90));

  if (offsetX > 0) {
    card.style.boxShadow = "0 26px 64px rgba(15, 157, 118, 0.25)";
  } else if (offsetX < 0) {
    card.style.boxShadow = "0 26px 64px rgba(215, 82, 82, 0.25)";
  } else {
    card.style.boxShadow = "";
  }
}

function attachSwipeHandlers(card, item) {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;

  card.addEventListener("pointerdown", (event) => {
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    offsetX = 0;
    offsetY = 0;
    card.classList.add("dragging");
    card.setPointerCapture(event.pointerId);
  });

  card.addEventListener("pointermove", (event) => {
    if (!dragging) {
      return;
    }

    offsetX = event.clientX - startX;
    offsetY = event.clientY - startY;
    applyCardTransform(card, offsetX, offsetY);
  });

  card.addEventListener("pointerup", () => {
    if (!dragging) {
      return;
    }

    dragging = false;
    card.classList.remove("dragging");
    settleCard(card, item, offsetX, offsetY);
  });

  card.addEventListener("pointercancel", () => {
    dragging = false;
    card.classList.remove("dragging");
    settleCard(card, item, offsetX, offsetY);
  });
}

function settleCard(card, item, offsetX, offsetY) {
  if (offsetX > 110) {
    voteForItem(item, "yes", card, 1);
    return;
  }

  if (offsetX < -110) {
    voteForItem(item, "no", card, -1);
    return;
  }

  if (offsetY > 120 && Math.abs(offsetX) < 70) {
    card.style.transform = "";
    setActiveView("results");
    return;
  }

  card.style.transform = "";
  applyCardTransform(card, 0, 0);
}

async function voteForItem(item, choice, card = null, direction = 0) {
  const decisionTimeMs = Math.round(performance.now() - state.cardStartTime);

  if (card) {
    card.style.transform = `translate(${direction * 130}%, 32px) rotate(${direction * 18}deg)`;
    card.style.opacity = "0";
  }

  try {
    await api("/api/vote", {
      method: "POST",
      body: JSON.stringify({
        itemId: item.id,
        choice,
        sessionId: state.sessionId,
        decisionTimeMs
      })
    });

    state.userVotes[item.id] = choice;
    state.history.push({ item, choice });
    state.remainingItems = state.remainingItems.filter((candidate) => candidate.id !== item.id);
    renderProgress();
    window.setTimeout(renderDeck, 180);

    if (state.activeView !== "discover") {
      refreshResults();
    }
  } catch (error) {
    console.error(error);
    elements.deckHint.textContent = error.message;
    renderDeck();
  }
}

async function undoLastVote() {
  const lastVote = state.history.pop();
  if (!lastVote) {
    return;
  }

  await api(
    `/api/vote?sessionId=${encodeURIComponent(state.sessionId)}&itemId=${encodeURIComponent(lastVote.item.id)}`,
    {
      method: "DELETE"
    }
  );

  delete state.userVotes[lastVote.item.id];
  state.remainingItems = [lastVote.item, ...state.remainingItems];
  renderProgress();
  renderDeck();

  if (state.activeView !== "discover") {
    refreshResults();
  }
}

function sortResults(items) {
  const cloned = [...items];
  const strategy = elements.sortSelect.value;

  if (strategy === "divisive") {
    cloned.sort((left, right) => {
      if (right.divisiveScore !== left.divisiveScore) {
        return right.divisiveScore - left.divisiveScore;
      }

      return right.totalVotes - left.totalVotes;
    });
    return cloned;
  }

  if (strategy === "rejected") {
    cloned.sort((left, right) => {
      const leftNoRate = left.totalVotes === 0 ? 0 : left.no / left.totalVotes;
      const rightNoRate = right.totalVotes === 0 ? 0 : right.no / right.totalVotes;

      if (rightNoRate !== leftNoRate) {
        return rightNoRate - leftNoRate;
      }

      return right.totalVotes - left.totalVotes;
    });
    return cloned;
  }

  if (strategy === "alphabetical") {
    cloned.sort((left, right) => left.name.localeCompare(right.name));
    return cloned;
  }

  cloned.sort((left, right) => {
    if (right.yesRate !== left.yesRate) {
      return right.yesRate - left.yesRate;
    }

    return right.totalVotes - left.totalVotes;
  });
  return cloned;
}

function resultMarkup(item) {
  const yesPercent = Math.round(item.yesRate * 100);
  const votedLabel =
    item.userChoice === "yes" ? "You bid" : item.userChoice === "no" ? "You passed" : "";
  const metaLine = votedLabel ? `${item.role} • ${votedLabel}` : item.role;

  return `
    <article class="result-card">
      <img src="${item.image}" alt="${item.label}" />
      <div>
        <p class="result-title">${item.name}</p>
        <p class="result-copy">${metaLine}</p>
      </div>
      <div class="result-score">
        <p class="result-rate">${yesPercent}% bid</p>
        <p class="result-tallies">${item.yes} bid • ${item.no} pass</p>
      </div>
    </article>
  `;
}

function renderResults() {
  const sorted = sortResults(state.results);
  elements.resultsList.innerHTML =
    sorted.map((item) => resultMarkup(item)).join("") ||
    '<p class="empty-copy">The market appears after the first board decision.</p>';
}

function renderMatches() {
  const matches = state.results.filter(
    (item) => item.userChoice === "yes" && item.yesRate >= 0.65 && item.totalVotes > 0
  );

  elements.matchesList.innerHTML =
    matches.map((item) => resultMarkup(item)).join("") ||
    '<p class="empty-copy">Bid on a few market favorites to build your steal sheet.</p>';
}

async function refreshResults() {
  const payload = await api(`/api/results?sessionId=${encodeURIComponent(state.sessionId)}`);
  state.results = payload.items;
  elements.analyticsText.textContent =
    `${payload.analytics.uniqueVotesCount} final calls from ${payload.analytics.sessionsCount} boards • avg decision ${Math.round(
      payload.analytics.averageDecisionTimeMs / 100
    ) / 10}s`;
  renderResults();
  renderMatches();
}

function attachEvents() {
  elements.yesButton.addEventListener("click", () => {
    if (state.remainingItems[0]) {
      voteForItem(state.remainingItems[0], "yes");
    }
  });

  elements.noButton.addEventListener("click", () => {
    if (state.remainingItems[0]) {
      voteForItem(state.remainingItems[0], "no");
    }
  });

  elements.undoButton.addEventListener("click", async () => {
    try {
      await undoLastVote();
    } catch (error) {
      console.error(error);
    }
  });

  elements.sortSelect.addEventListener("change", renderResults);
  elements.resultsShortcut.addEventListener("click", () => setActiveView("results"));
  elements.emptyResultsButton.addEventListener("click", () => setActiveView("results"));
  elements.refreshButton.addEventListener("click", async () => {
    await loadInitialData();
    await refreshResults();
  });

  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveView(tab.dataset.target);
    });
  });
}

async function init() {
  state.sessionId = getSessionId();
  attachEvents();
  await loadInitialData();
  await refreshResults();
}

init().catch((error) => {
  console.error(error);
  elements.deckHint.textContent = "Could not load the app. Check the server and try refresh.";
});
