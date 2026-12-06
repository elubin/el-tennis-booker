const actionIds = ["lookup", "queue", "automate"];
const actionLabels = {
  lookup: "Show available times",
  queue: "Query pending bookings",
  automate: "Book pending from queue",
};
const busyLabels = {
  lookup: "Signing in…",
  queue: "Querying…",
  automate: "Booking…",
};

function disableActions(activeId) {
  for (const id of actionIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.disabled = true;
    if (id === activeId) el.textContent = busyLabels[id];
  }
}

function enableActions() {
  for (const id of actionIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.disabled = false;
    el.textContent = actionLabels[id];
  }
}

function showBanner(message) {
  let node = document.querySelector("p.banner");
  if (!node) {
    node = document.createElement("p");
    node.className = "banner";
    const actions = document.querySelector(".actions");
    if (actions) actions.before(node);
    else document.body.appendChild(node);
  }
  node.textContent = message;
}

function bindSettingsPage() {
  document.getElementById("lookup")?.addEventListener("click", async () => {
    disableActions("lookup");
    await postAndReplace({ action: "lookup" });
  });
  document.getElementById("queue")?.addEventListener("click", async () => {
    disableActions("queue");
    await postAndReplace({ action: "queue" });
  });
  document.getElementById("automate")?.addEventListener("click", async () => {
    disableActions("automate");
    await postAndReplace({ action: "automate" });
  });
  for (const button of document.querySelectorAll(".slot")) {
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "Opening Book page…";
      await postAndReplace({
        action: "checkout",
        date: button.dataset.date,
        surface: button.dataset.surface,
        seconds: Number(button.dataset.seconds),
        label: button.dataset.label,
      });
    });
  }
}

async function postAndReplace(body) {
  try {
    const response = await fetch(location.pathname || "/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status}).`);
    }
    document.open();
    document.write(await response.text());
    document.close();
  } catch (error) {
    enableActions();
    showBanner(error?.message || String(error));
  }
}

bindSettingsPage();